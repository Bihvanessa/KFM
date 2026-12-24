import { createHash } from 'node:crypto';
import { config } from '../config.js';

/**
 * Photos and videos live in the church's Cloudinary account.
 *
 * The browser uploads straight to Cloudinary (large videos never pass through our server), but only
 * with a one-time signature from us: the signature fixes the folder, the allowed file types and the
 * size limits, and only expires minutes later. The secret key never leaves this server.
 */
const cld = config.cloudinary;

export type UploadKind = 'image' | 'video';

const FORMATS: Record<UploadKind, string> = {
  image: 'jpg,jpeg,png,webp,gif,heic,heif',
  video: 'mp4,mov,webm,m4v',
};

/** Cloudinary's signature: the parameters sorted by name, joined as a=1&b=2, then the secret, hashed with SHA-1. */
const sign = (params: Record<string, string | number>) =>
  createHash('sha1')
    .update(
      Object.keys(params)
        .sort()
        .map((k) => `${k}=${params[k]}`)
        .join('&') + cld.apiSecret,
    )
    .digest('hex');

/** Everything the browser needs for one upload. */
export function uploadTicket(kind: UploadKind, folder: string) {
  const params: Record<string, string | number> = {
    folder: `kfm/${folder}`,
    allowed_formats: FORMATS[kind],
    timestamp: Math.floor(Date.now() / 1000),
    // Photos are kept at a sensible size, whatever comes in (the page also shrinks them first)
    ...(kind === 'image' ? { transformation: 'c_limit,w_2400,h_2400' } : {}),
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${cld.cloudName}/${kind}/upload`,
    fields: { ...params, api_key: cld.apiKey, signature: sign(params) },
  };
}

/** True for files stored in our own Cloudinary account. */
export const isOurFile = (url: unknown): url is string =>
  typeof url === 'string' && !!cld.cloudName && url.startsWith(`https://res.cloudinary.com/${cld.cloudName}/`);

/** ".../image/upload/f_auto,q_auto/v1712/kfm/staff/abc.jpg" → { type: image, id: kfm/staff/abc } */
function locate(url: string): { type: UploadKind; id: string } | null {
  const m = /^https:\/\/res\.cloudinary\.com\/[^/]+\/(image|video)\/upload\/(?:.*?\/)?v\d+\/(.+?)(?:\.\w+)?$/.exec(url);
  return m ? { type: m[1] as UploadKind, id: decodeURIComponent(m[2]!) } : null;
}

/** Deletes our files from Cloudinary (when their record is deleted, or the picture is replaced). Never throws. */
export async function removeFiles(urls: unknown[]) {
  if (!cld.ready) return;
  const seen = new Set<string>();
  for (const url of urls) {
    if (!isOurFile(url)) continue;
    const at = locate(url);
    if (!at || seen.has(at.id)) continue;
    seen.add(at.id);
    const params = { public_id: at.id, timestamp: Math.floor(Date.now() / 1000), invalidate: 'true' };
    const body = new URLSearchParams({ ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])), api_key: cld.apiKey, signature: sign(params) });
    await fetch(`https://api.cloudinary.com/v1_1/${cld.cloudName}/${at.type}/destroy`, { method: 'POST', body })
      .then(async (r) => {
        const res = (await r.json().catch(() => ({}))) as { result?: string };
        if (res.result !== 'ok' && res.result !== 'not found') console.error('[cloudinary] could not delete', at.id, res);
      })
      .catch((err) => console.error('[cloudinary] could not delete', at.id, err));
  }
}

/** The picture fields used across the content lists. */
export const PICTURE_FIELDS = ['thumbnail', 'banner', 'photo', 'image', 'poster', 'mediaUrl', 'thumbnailUrl'] as const;

/** Our files that a change leaves behind: removed from the record, or replaced by another picture. */
export function leftBehind(before: Record<string, unknown> | null | undefined, after?: Record<string, unknown>) {
  if (!before) return [];
  return PICTURE_FIELDS.filter((f) => isOurFile(before[f]) && (!after || (f in after && after[f] !== before[f]))).map((f) => before[f]);
}
