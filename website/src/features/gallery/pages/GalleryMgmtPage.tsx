import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  CheckSquare,
  Clock3,
  ExternalLink,
  Film,
  ImageIcon,
  Images,
  Pencil,
  Play,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { uploadAll, uploadProblem } from '@/lib/upload';
import { SERVICE_TYPES, getMomentAgeDays } from '@/features/gallery/data/mockGallery';
import { EmptyState, Field, fieldCls, PageHeader, Panel, SegmentedTabs, StatCard, rise } from '@/features/dashboard/ui/kit';
import {
  ConfirmDialog,
  IconButton,
  PhotoPicker,
  PrimaryButton,
  SearchField,
  SecondaryButton,
  Sheet,
  Toggle,
} from '@/features/dashboard/ui/overlays';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

const CATEGORIES = ['Worship & Altar', 'Capturing Moments', 'Study of the Word', 'Prayer Altar', 'Charity & Outreaches'];
const KEEP_OPTIONS = [14, 30, 60, 90];

interface Moment {
  id: string;
  title: string;
  caption?: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  thumbnailUrl?: string;
  serviceDate: string;
  serviceType: string;
  category: string;
  duration?: string;
  uploadedBy?: string;
  isPermanent: boolean;
}

type NewMoment = Omit<Moment, 'id'>;
interface AppSlice {
  galleryMoments: Moment[];
  galleryRetentionSettings: { retentionDays: number };
  addGalleryMoments: (list: NewMoment[]) => Promise<unknown>;
  updateGalleryMoment: (id: string, d: Partial<Moment>) => void;
  deleteGalleryMoment: (id: string) => void;
  bulkDeleteGalleryMoments: (ids: string[]) => void;
  togglePermanentPreserve: (id: string) => void;
  purgeExpiredMoments: (days: number) => number;
  updateRetentionSettings: (s: { retentionDays: number }) => void;
}

const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** A picture of the item: the photo, or the first frame of a video. */
const Thumb = ({ m, className }: { m: Pick<Moment, 'mediaType' | 'mediaUrl' | 'thumbnailUrl'>; className?: string }) =>
  m.mediaType === 'video' && !m.thumbnailUrl ? (
    <video src={`${m.mediaUrl}#t=0.5`} preload="metadata" muted playsInline className={className} />
  ) : (
    <img src={m.thumbnailUrl || m.mediaUrl} alt="" loading="lazy" className={className} />
  );

/** A chosen item: `url` is a preview until saved; `file` is set for files from the computer (uploaded on save). */
type Upload = { url: string; type: 'image' | 'video'; name: string; file?: File };
interface UploadForm {
  files: Upload[];
  title: string;
  serviceDate: string;
  serviceType: string;
  category: string;
  caption: string;
  duration: string;
  isPermanent: boolean;
}
const emptyUpload = (): UploadForm => ({
  files: [],
  title: '',
  serviceDate: today(),
  serviceType: SERVICE_TYPES[0],
  category: CATEGORIES[0],
  caption: '',
  duration: '',
  isPermanent: false,
});

/** Media Team: photos and short videos from services, shown on the website's gallery. */
export const GalleryMgmtPage = () => {
  const app = useApp() as unknown as AppSlice;
  const moments = app.galleryMoments;
  const keepDays = app.galleryRetentionSettings.retentionDays;

  const [tab, setTab] = useState<'all' | 'image' | 'video' | 'kept' | 'old'>('all');
  const [query, setQuery] = useState('');
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [upload, setUpload] = useState<UploadForm | null>(null);
  const [sending, setSending] = useState<{ share: number; done: number; total: number } | null>(null);
  const [problem, setUploadProblem] = useState('');
  const [edit, setEdit] = useState<Moment | null>(null);
  const [preview, setPreview] = useState<Moment | null>(null);
  const [confirm, setConfirm] = useState<null | { kind: 'one'; m: Moment } | { kind: 'many' } | { kind: 'cleanup' }>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const daysLeft = (m: Moment) => keepDays - getMomentAgeDays(m.serviceDate);
  const isOld = (m: Moment) => !m.isPermanent && daysLeft(m) < 0;
  const old = moments.filter(isOld);
  const soon = moments.filter((m) => !m.isPermanent && daysLeft(m) >= 0 && daysLeft(m) <= 7);

  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      moments.filter((m) => {
        if (tab === 'image' && m.mediaType !== 'image') return false;
        if (tab === 'video' && m.mediaType !== 'video') return false;
        if (tab === 'kept' && !m.isPermanent) return false;
        if (tab === 'old' && !isOld(m)) return false;
        return !q || [m.title, m.caption, m.serviceType, m.serviceDate].some((v) => v?.toLowerCase().includes(q));
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [moments, tab, q, keepDays],
  );

  const toggleSelect = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const stopSelecting = () => {
    setSelecting(false);
    setSelected([]);
  };

  /* ── Upload ── */
  const addFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const all = [...list];
    const refused = all.map((f) => uploadProblem(f, true)).filter(Boolean);
    setUploadProblem(refused[0] ?? '');
    const files: Upload[] = all
      .filter((f) => !uploadProblem(f, true))
      .map((f) => ({ url: URL.createObjectURL(f), type: f.type.startsWith('video/') ? 'video' : 'image', name: f.name, file: f }));
    setUpload((u) => ({ ...(u ?? emptyUpload()), files: [...(u?.files ?? []), ...files] }));
  };
  const closeUpload = () => {
    if (sending) return; // don't lose an upload half way
    upload?.files.forEach((f) => f.file && URL.revokeObjectURL(f.url));
    setUploadProblem('');
    setUpload(null);
  };
  const saveUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!upload?.files.length || sending) return;
    setUploadProblem('');
    const fromComputer = upload.files.filter((f) => f.file);
    setSending({ share: 0, done: 0, total: fromComputer.length });
    try {
      // 1. Send the files to the church's photo storage
      const stored = await uploadAll(fromComputer.map((f) => f.file!), 'gallery', (share, done) => setSending({ share, done, total: fromComputer.length }));
      const byFile = new Map(fromComputer.map((f, i) => [f, stored[i]!]));
      // 2. Save the gallery items with their web addresses
      const many = upload.files.length > 1;
      const saved = await app.addGalleryMoments(
        upload.files.map((f, i) => {
          const up = byFile.get(f);
          return {
            title: many ? `${upload.title.trim()} (${i + 1})` : upload.title.trim(),
            caption: upload.caption.trim(),
            mediaType: f.type,
            mediaUrl: up?.url ?? f.url,
            thumbnailUrl: up?.thumbnail ?? (f.type === 'image' ? f.url : ''),
            serviceDate: upload.serviceDate,
            serviceType: upload.serviceType,
            category: upload.category,
            duration: f.type === 'video' ? upload.duration || up?.duration || undefined : undefined,
            isPermanent: upload.isPermanent,
          };
        }),
      );
      if (saved) {
        upload.files.forEach((f) => f.file && URL.revokeObjectURL(f.url));
        setUpload(null);
      }
    } catch (err) {
      setUploadProblem(err instanceof Error ? err.message : 'The upload stopped. Please try again.');
    } finally {
      setSending(null);
    }
  };
  const saveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    const { id, ...rest } = edit;
    app.updateGalleryMoment(id, rest);
    setEdit(null);
  };

  const stats = [
    { label: 'Photos', value: moments.filter((m) => m.mediaType === 'image').length, hint: 'In the gallery', Icon: ImageIcon },
    { label: 'Videos', value: moments.filter((m) => m.mediaType === 'video').length, hint: 'Short service clips', Icon: Film },
    { label: 'Kept forever', value: moments.filter((m) => m.isPermanent).length, hint: 'Never removed', Icon: Star },
    { label: 'Removed soon', value: soon.length + old.length, hint: soon.length + old.length ? 'Star the ones to keep' : 'Nothing to check', Icon: Clock3 },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Media Team"
        title="Service Gallery"
        intro={`Photos and short videos from services. After ${keepDays} days you can clear the old ones in one go; starred items always stay.`}
        actions={
          <>
            <a href="/gallery" target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-kfm-navy-ink ring-1 ring-slate-200 hover:ring-kfm-navy-ink">
              View gallery <ExternalLink className="h-4 w-4" />
            </a>
            <PrimaryButton Icon={Plus} onClick={() => setUpload(emptyUpload())}>
              Add photos
            </PrimaryButton>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} stat={s} index={i + 1} />
        ))}
      </div>

      {/* How long things stay */}
      <section {...rise(5)} className="dash-rise flex flex-col gap-4 rounded-[22px] bg-kfm-navy-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10">
            <Clock3 className="h-5 w-5" />
          </span>
          <div>
            <p className="font-semibold">Keep photos and videos for</p>
            <p className="mt-0.5 text-sm text-white/60">Nothing is deleted on its own: press Remove old when you want to clear older items and keep the storage small. Starred items always stay.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Days to keep"
            value={keepDays}
            onChange={(e) => app.updateRetentionSettings({ retentionDays: Number(e.target.value) })}
            className="h-11 rounded-full border-0 bg-white/10 pl-4 pr-9 text-sm font-semibold text-white ring-1 ring-white/20 focus:ring-2 focus:ring-white [&>option]:text-kfm-navy-ink"
          >
            {KEEP_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </select>
          {old.length > 0 && (
            <button type="button" onClick={() => setConfirm({ kind: 'cleanup' })} className="btn-main-light inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold">
              <Trash2 className="h-4 w-4" /> Remove {old.length} old
            </button>
          )}
        </div>
      </section>

      <Panel {...rise(6)} bodyClassName="p-0">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="overflow-x-auto">
            <SegmentedTabs
              label="What to show"
              value={tab}
              onChange={(v) => {
                setTab(v);
                setSelected([]);
              }}
              tabs={[
                { value: 'all', label: 'All', count: moments.length },
                { value: 'image', label: 'Photos' },
                { value: 'video', label: 'Videos' },
                { value: 'kept', label: 'Kept' },
                { value: 'old', label: 'Old', count: old.length },
              ]}
            />
          </div>
          <div className="flex items-center gap-3">
            <SearchField value={query} onChange={setQuery} placeholder="Search the gallery" />
            {!selecting && shown.length > 0 && (
              <SecondaryButton size="sm" Icon={CheckSquare} onClick={() => setSelecting(true)} className="h-11 shrink-0">
                Select
              </SecondaryButton>
            )}
          </div>
        </div>

        {/* Selection bar */}
        {selecting && (
          <div className="dash-fade flex flex-wrap items-center justify-between gap-3 bg-kfm-blue-mist/60 px-5 py-3">
            <p className="text-sm font-semibold text-kfm-navy-ink">
              {selected.length ? `${selected.length} selected` : 'Tap photos to select them'}
            </p>
            <div className="flex items-center gap-2">
              <SecondaryButton size="sm" onClick={() => setSelected(selected.length === shown.length ? [] : shown.map((m) => m.id))}>
                {selected.length === shown.length ? 'Select none' : 'Select all'}
              </SecondaryButton>
              <PrimaryButton size="sm" Icon={Trash2} disabled={!selected.length} onClick={() => setConfirm({ kind: 'many' })}>
                Delete
              </PrimaryButton>
              <IconButton Icon={X} label="Stop selecting" onClick={stopSelecting} />
            </div>
          </div>
        )}

        {shown.length === 0 ? (
          <EmptyState
            Icon={Images}
            title={q ? 'Nothing matches your search' : tab === 'old' ? 'No old items' : tab === 'kept' ? 'Nothing starred yet' : 'The gallery is empty'}
            action={
              !q && tab === 'all' ? (
                <PrimaryButton Icon={Plus} onClick={() => setUpload(emptyUpload())}>
                  Add photos
                </PrimaryButton>
              ) : undefined
            }
          >
            {tab === 'kept' && !q ? 'Star a photo to keep it on the website forever.' : undefined}
          </EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-3 p-4 sm:gap-5 sm:p-5 md:grid-cols-3 2xl:grid-cols-4">
            {shown.map((m) => {
              const left = daysLeft(m);
              const isSel = selected.includes(m.id);
              return (
                <article key={m.id} className={cx('group overflow-hidden rounded-[18px] bg-white ring-1 transition-all', isSel ? 'ring-2 ring-kfm-navy-ink' : 'ring-slate-200/80')}>
                  <button
                    type="button"
                    onClick={() => (selecting ? toggleSelect(m.id) : setPreview(m))}
                    className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100"
                    aria-label={selecting ? `Select ${m.title}` : `Open ${m.title}`}
                  >
                    <Thumb m={m} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    {m.mediaType === 'video' && (
                      <span className="absolute inset-0 grid place-items-center">
                        <span className="grid h-11 w-11 place-items-center rounded-full bg-white/90 text-kfm-navy-ink shadow">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>
                      </span>
                    )}
                    {m.duration && <span className="absolute bottom-2 right-2 rounded-full bg-kfm-navy/80 px-2 py-0.5 text-[11px] font-semibold text-white">{m.duration}</span>}
                    {selecting && (
                      <span className={cx('absolute left-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full ring-2 ring-white', isSel ? 'bg-kfm-navy-ink' : 'bg-white/70')}>
                        {isSel && <span className="h-2.5 w-2.5 rounded-full bg-white" />}
                      </span>
                    )}
                  </button>
                  <div className="p-3 sm:p-4">
                    <p className="line-clamp-1 text-sm font-semibold text-kfm-navy-ink">{m.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                      {fmtDate(m.serviceDate)} · {m.serviceType}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-x-1">
                      <span
                        className={cx(
                          'whitespace-nowrap text-[11.5px] font-semibold',
                          m.isPermanent ? 'text-kfm-blue' : left < 0 ? 'text-kfm-rose-hover' : left <= 7 ? 'text-[#93670F]' : 'text-slate-400',
                        )}
                      >
                        {m.isPermanent ? 'Kept forever' : left < 0 ? 'Removing soon' : left === 0 ? 'Last day' : `${left} days left`}
                      </span>
                      {!selecting && (
                        <span className="-mx-1.5 flex">
                          <IconButton
                            Icon={Star}
                            label={m.isPermanent ? 'Stop keeping forever' : 'Keep forever'}
                            onClick={() => app.togglePermanentPreserve(m.id)}
                            className={m.isPermanent ? '!text-kfm-blue [&>svg]:fill-current' : ''}
                          />
                          <IconButton Icon={Pencil} label={`Edit ${m.title}`} onClick={() => setEdit({ ...m })} className="hidden sm:grid" />
                          <IconButton Icon={Trash2} tone="danger" label={`Delete ${m.title}`} onClick={() => setConfirm({ kind: 'one', m })} />
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Panel>

      {/* ── Add photos / videos ── */}
      <Sheet
        open={!!upload}
        onClose={closeUpload}
        title="Add to the gallery"
        intro="Choose several photos at once. They share the details below."
        wide
        footer={
          <PrimaryButton type="submit" form="upload-form" disabled={!upload?.files.length || !upload.title.trim() || !!sending}>
            {sending
              ? sending.total
                ? `Uploading ${Math.min(sending.done + 1, sending.total)} of ${sending.total}… ${Math.round(sending.share * 100)}%`
                : 'Saving…'
              : upload && upload.files.length > 1
                ? `Add ${upload.files.length} items`
                : 'Add to gallery'}
          </PrimaryButton>
        }
      >
        {upload && (
          <form id="upload-form" onSubmit={saveUpload} className="space-y-6">
            <div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addFiles(e.dataTransfer.files);
                }}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition hover:border-kfm-navy-ink"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-kfm-blue shadow-sm">
                  <Upload className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold text-kfm-navy-ink">Choose photos or videos</span>
                <span className="text-xs text-slate-500">or drag them here. Short videos (under a minute) work best.</span>
              </button>
              <input ref={fileRef} type="file" accept="image/*,video/*" multiple className="hidden" onChange={(e) => (addFiles(e.target.files), (e.target.value = ''))} />
              {problem && (
                <p className="mt-3 text-[13px] font-medium text-kfm-rose-hover" role="alert">
                  {problem}
                </p>
              )}

              {upload.files.length > 0 && (
                <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {upload.files.map((f, i) => (
                    <div key={f.url} className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
                      <Thumb m={{ mediaType: f.type, mediaUrl: f.url, thumbnailUrl: f.type === 'image' ? f.url : '' }} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        aria-label={`Remove ${f.name}`}
                        onClick={() => setUpload({ ...upload, files: upload.files.filter((_, j) => j !== i) })}
                        className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-kfm-navy-ink shadow"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {upload.files.length === 0 && (
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm font-semibold text-kfm-blue">Or use a church photo</summary>
                  <div className="mt-3">
                    <PhotoPicker purpose="gallery" value="" onChange={(src) => setUpload({ ...upload, files: [{ url: src, type: 'image', name: 'Church photo' }] })} />
                  </div>
                </details>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Title" hint={upload.files.length > 1 ? 'numbered for each photo' : undefined} htmlFor="up-title">
                <input id="up-title" required className={fieldCls} value={upload.title} onChange={(e) => setUpload({ ...upload, title: e.target.value })} placeholder="e.g. Sunday worship" />
              </Field>
              <Field label="Service date" htmlFor="up-date">
                <input id="up-date" type="date" required max={today()} className={fieldCls} value={upload.serviceDate} onChange={(e) => setUpload({ ...upload, serviceDate: e.target.value })} />
              </Field>
              <Field label="Service" htmlFor="up-service">
                <select id="up-service" className={fieldCls} value={upload.serviceType} onChange={(e) => setUpload({ ...upload, serviceType: e.target.value })}>
                  {SERVICE_TYPES.map((s: string) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="Theme" htmlFor="up-cat">
                <select id="up-cat" className={fieldCls} value={upload.category} onChange={(e) => setUpload({ ...upload, category: e.target.value })}>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
            </div>
            {upload.files.some((f) => f.type === 'video') && (
              <Field label="Video length" hint="optional" htmlFor="up-dur">
                <input id="up-dur" className={fieldCls} value={upload.duration} onChange={(e) => setUpload({ ...upload, duration: e.target.value })} placeholder="0:45" />
              </Field>
            )}
            <Field label="Caption" hint="optional" htmlFor="up-caption">
              <textarea id="up-caption" rows={2} className={fieldCls} value={upload.caption} onChange={(e) => setUpload({ ...upload, caption: e.target.value })} />
            </Field>
            <Toggle checked={upload.isPermanent} onChange={(v) => setUpload({ ...upload, isPermanent: v })} label="Keep forever" hint={`Otherwise it can be cleared after ${keepDays} days.`} />
          </form>
        )}
      </Sheet>

      {/* ── Edit details ── */}
      <Sheet
        open={!!edit}
        onClose={() => setEdit(null)}
        title="Edit details"
        footer={
          <PrimaryButton type="submit" form="edit-form">
            Save changes
          </PrimaryButton>
        }
      >
        {edit && (
          <form id="edit-form" onSubmit={saveEdit} className="space-y-5">
            <Thumb m={edit} className="aspect-video w-full rounded-2xl object-cover" />
            <Field label="Title" htmlFor="ed-title">
              <input id="ed-title" required className={fieldCls} value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Service date" htmlFor="ed-date">
                <input id="ed-date" type="date" required className={fieldCls} value={edit.serviceDate} onChange={(e) => setEdit({ ...edit, serviceDate: e.target.value })} />
              </Field>
              <Field label="Service" htmlFor="ed-service">
                <select id="ed-service" className={fieldCls} value={edit.serviceType} onChange={(e) => setEdit({ ...edit, serviceType: e.target.value })}>
                  {SERVICE_TYPES.map((s: string) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Caption" hint="optional" htmlFor="ed-caption">
              <textarea id="ed-caption" rows={3} className={fieldCls} value={edit.caption ?? ''} onChange={(e) => setEdit({ ...edit, caption: e.target.value })} />
            </Field>
          </form>
        )}
      </Sheet>

      {/* ── Preview ── */}
      <Sheet open={!!preview} onClose={() => setPreview(null)} title={preview?.title ?? ''} intro={preview ? `${fmtDate(preview.serviceDate)} · ${preview.serviceType}` : undefined} wide>
        {preview &&
          (preview.mediaType === 'video' ? (
            <video src={preview.mediaUrl} controls playsInline className="w-full rounded-2xl bg-black" />
          ) : (
            <img src={preview.mediaUrl} alt={preview.title} className="w-full rounded-2xl" />
          ))}
        {preview?.caption && <p className="mt-4 text-[15px] leading-relaxed text-slate-600">{preview.caption}</p>}
        {preview?.uploadedBy && <p className="mt-2 text-sm text-slate-400">Added by {preview.uploadedBy}</p>}
      </Sheet>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (!confirm) return;
          if (confirm.kind === 'one') app.deleteGalleryMoment(confirm.m.id);
          if (confirm.kind === 'many') {
            app.bulkDeleteGalleryMoments(selected);
            stopSelecting();
          }
          if (confirm.kind === 'cleanup') app.purgeExpiredMoments(keepDays);
        }}
        title={
          confirm?.kind === 'many'
            ? `Delete ${selected.length} item${selected.length === 1 ? '' : 's'}?`
            : confirm?.kind === 'cleanup'
              ? `Remove ${old.length} old item${old.length === 1 ? '' : 's'}?`
              : 'Delete this item?'
        }
        confirmLabel={confirm?.kind === 'cleanup' ? 'Remove' : 'Delete'}
      >
        {confirm?.kind === 'cleanup'
          ? `These are older than ${keepDays} days and not starred. They will leave the website. This can't be undone.`
          : "They will be removed from the website's gallery. This can't be undone."}
      </ConfirmDialog>
    </div>
  );
};
