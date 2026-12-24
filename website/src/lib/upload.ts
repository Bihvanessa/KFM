import { api, ApiError } from '@/lib/api';

/**
 * Uploads a photo or video to the church's Cloudinary account.
 *
 * 1. Photos are shrunk in the browser first (quicker on phone data, and the same quality on screen).
 * 2. Our server checks the worker's role and gives a one-time signed permission for this one file.
 * 3. The file goes straight to Cloudinary; we keep only its web address.
 */
export type UploadPurpose = 'sermons' | 'events' | 'highlights' | 'gallery' | 'staff';
export type Uploaded = { url: string; kind: 'image' | 'video'; thumbnail: string; duration?: string };

const MB = 1024 * 1024;
const MAX_IMAGE = 10 * MB; // Cloudinary's free plan limit per photo
const MAX_VIDEO = 100 * MB; // and per video
const LONGEST_SIDE = 2000;

/** Makes a big photo smaller (keeps the original when it is already small, or the browser can't read it). */
async function shrink(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file; // GIF keeps its animation; HEIC goes as is
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
  if (!bmp) return file;
  const scale = Math.min(1, LONGEST_SIDE / Math.max(bmp.width, bmp.height));
  if (scale === 1 && file.size < 1.5 * MB) {
    bmp.close();
    return file;
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const type = file.type === 'image/png' ? 'image/webp' : 'image/jpeg'; // WebP keeps see-through parts of logos
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, type, 0.85));
  return blob && blob.size < file.size ? blob : file;
}

const minutes = (sec?: number) => (sec ? `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}` : undefined);

/** Cloudinary serves the best format and size for each phone or computer. */
const forImage = (url: string) => url.replace('/image/upload/', '/image/upload/f_auto,q_auto/');
/** Videos as MP4, which plays everywhere (iPhone .mov files included). */
const forVideo = (url: string) => url.replace('/video/upload/', '/video/upload/q_auto/').replace(/\.\w+$/, '.mp4');
/** A still picture from the first second of the video. */
const posterOf = (url: string) => url.replace('/video/upload/', '/video/upload/so_1,q_auto/').replace(/\.\w+$/, '.jpg');

export function uploadProblem(file: File, videos = false): string | null {
  const isVideo = file.type.startsWith('video/');
  if (isVideo && !videos) return 'Only photos can be added here.';
  if (!isVideo && !file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) return `"${file.name}" is not a photo${videos ? ' or video' : ''}.`;
  if (isVideo && file.size > MAX_VIDEO) return `"${file.name}" is over 100 MB. Trim the video to a shorter clip first.`;
  return null;
}

export async function uploadFile(file: File, purpose: UploadPurpose, onProgress?: (share: number) => void): Promise<Uploaded> {
  const kind = file.type.startsWith('video/') ? 'video' : 'image';
  const body = kind === 'image' ? await shrink(file) : file;
  if (kind === 'image' && body.size > MAX_IMAGE) throw new ApiError(400, `"${file.name}" is too large (over 10 MB). Try a smaller photo.`);

  const ticket = await api<{ url: string; fields: Record<string, string | number> }>('/uploads/sign', { body: { purpose, kind } });
  const form = new FormData();
  for (const [k, v] of Object.entries(ticket.fields)) form.append(k, String(v));
  form.append('file', body, file.name);

  const res = await new Promise<{ secure_url: string; duration?: number }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', ticket.url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => {
      const data = (() => {
        try {
          return JSON.parse(xhr.responseText);
        } catch {
          return {};
        }
      })();
      if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) resolve(data);
      else reject(new ApiError(xhr.status, /format/i.test(data?.error?.message ?? '') ? `"${file.name}" is a file type that can't be used.` : `"${file.name}" could not be uploaded. Please try again.`));
    };
    xhr.onerror = () => reject(new ApiError(0, "The upload stopped. Check your internet connection and try again."));
    xhr.send(form);
  });

  return kind === 'image'
    ? { url: forImage(res.secure_url), kind, thumbnail: forImage(res.secure_url) }
    : { url: forVideo(res.secure_url), kind, thumbnail: posterOf(res.secure_url), duration: minutes(res.duration) };
}

/** Uploads several files, three at a time, reporting overall progress (0 to 1). */
export async function uploadAll(files: File[], purpose: UploadPurpose, onProgress?: (share: number, done: number) => void) {
  const shares = files.map(() => 0);
  const out: Uploaded[] = new Array(files.length);
  let done = 0;
  let next = 0;
  const report = () => onProgress?.(shares.reduce((a, b) => a + b, 0) / files.length, done);
  const worker = async () => {
    while (next < files.length) {
      const i = next++;
      out[i] = await uploadFile(files[i]!, purpose, (s) => ((shares[i] = s), report()));
      shares[i] = 1;
      done++;
      report();
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, files.length) }, worker));
  return out;
}
