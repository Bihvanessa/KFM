import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clapperboard,
  Clock3,
  ExternalLink,
  FilePen,
  Mic,
  Pencil,
  Plus,
  Send,
  Trash2,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { can, type PublishStatus, type Role, type Sermon, type ShortClip } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { youTubeEmbed, youTubeThumb, youTubeWatch } from '@/lib/youtube';
import { EmptyState, Field, fieldCls, PageHeader, Panel, SegmentedTabs, StatCard, StatusPill, rise, type PillTone } from '@/features/dashboard/ui/kit';
import {
  ConfirmDialog,
  IconButton,
  PhotoPicker,
  PrimaryButton,
  SearchField,
  SecondaryButton,
  Sheet,
} from '@/features/dashboard/ui/overlays';

const CATEGORIES = ['Study of the Word', 'Prayer & Intercession', 'Fasting & Consecration', 'Charity & Compassion', 'Kingdom Destiny'];

const STATUS: Record<PublishStatus, { label: string; tone: PillTone }> = {
  published: { label: 'Published', tone: 'green' },
  pending: { label: 'Waiting for approval', tone: 'amber' },
  draft: { label: 'Draft', tone: 'neutral' },
};

const fmtDate = (d: string) => {
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? d : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

type SermonForm = Omit<Sermon, 'id' | 'downloads' | 'views' | 'status'> & { id?: string; status?: PublishStatus };
const newSermon = (speaker: string): SermonForm => ({
  title: '',
  speaker,
  date: new Date().toISOString().slice(0, 10),
  category: CATEGORIES[0],
  scripture: '',
  description: '',
  audioUrl: '',
  videoUrl: '',
  duration: '',
  thumbnail: '',
});

type ClipForm = Omit<ShortClip, 'id'> & { id?: string };
const newClip = (speaker: string): ClipForm => ({ title: '', speaker, duration: '', topic: CATEGORIES[1], excerpt: '', youtubeFullUrl: '' });

interface AppSlice {
  currentRole: Role;
  sermons: Sermon[];
  addSermon: (s: Partial<Sermon>) => void;
  updateSermon: (id: string, s: Partial<Sermon>) => void;
  deleteSermon: (id: string) => void;
  setSermonStatus: (id: string, status: PublishStatus, note?: string) => void;
  shortVideos: ShortClip[];
  addShortVideo: (c: Partial<ShortClip>) => void;
  updateShortVideo: (id: string, c: Partial<ShortClip>) => void;
  deleteShortVideo: (id: string) => void;
}

/** Media Team adds sermons and clips; the Lead Pastor approves sermons before they go on the website. */
export const SermonsMgmtPage = () => {
  const app = useApp() as unknown as AppSlice;
  const { sermons, shortVideos, currentRole } = app;
  const canEdit = can(currentRole, 'sermons.manage');
  const canApprove = can(currentRole, 'content.approve');
  const defaultSpeaker = sermons[0]?.speaker ?? '';

  const [tab, setTab] = useState<'sermons' | 'clips'>('sermons');
  const [filter, setFilter] = useState<'all' | PublishStatus>(canApprove && !canEdit ? 'pending' : 'all');
  const [query, setQuery] = useState('');

  const [sermonForm, setSermonForm] = useState<SermonForm | null>(null);
  const [clipForm, setClipForm] = useState<ClipForm | null>(null);
  const [toDelete, setToDelete] = useState<{ kind: 'sermon' | 'clip'; id: string; title: string } | null>(null);
  const [sendBack, setSendBack] = useState<{ id: string; title: string; note: string } | null>(null);

  const counts = useMemo(
    () => ({
      published: sermons.filter((s) => s.status === 'published').length,
      pending: sermons.filter((s) => s.status === 'pending').length,
      draft: sermons.filter((s) => s.status === 'draft').length,
    }),
    [sermons],
  );

  const q = query.trim().toLowerCase();
  const shownSermons = sermons.filter(
    (s) =>
      (filter === 'all' || s.status === filter) &&
      (!q || [s.title, s.speaker, s.scripture, s.category].some((v) => v?.toLowerCase().includes(q))),
  );
  const shownClips = shortVideos.filter((c) => !q || [c.title, c.speaker, c.topic].some((v) => v?.toLowerCase().includes(q)));

  /* ── Saving ── */
  const saveSermon = (status: PublishStatus) => {
    if (!sermonForm) return;
    const { id, ...rest } = sermonForm;
    const data = { ...rest, videoUrl: youTubeEmbed(rest.videoUrl) ?? rest.videoUrl, thumbnail: rest.thumbnail || youTubeThumb(rest.videoUrl) || '' };
    if (id) {
      app.updateSermon(id, data);
      if (status !== sermonForm.status) app.setSermonStatus(id, status);
    } else {
      app.addSermon({ ...data, status });
    }
    setSermonForm(null);
  };
  const submitSermon = (e: FormEvent) => {
    e.preventDefault();
    saveSermon(sermonForm?.status === 'published' ? 'published' : 'pending');
  };

  const submitClip = (e: FormEvent) => {
    e.preventDefault();
    if (!clipForm) return;
    const { id, ...rest } = clipForm;
    const data = {
      ...rest,
      youtubeFullUrl: youTubeWatch(rest.youtubeFullUrl) ?? rest.youtubeFullUrl,
      embedUrl: youTubeEmbed(rest.youtubeFullUrl) ?? undefined,
      thumbnail: youTubeThumb(rest.youtubeFullUrl) ?? rest.thumbnail,
    };
    if (id) app.updateShortVideo(id, data);
    else app.addShortVideo(data);
    setClipForm(null);
  };

  const sermonVideoOk = !sermonForm?.videoUrl || !!youTubeEmbed(sermonForm.videoUrl);
  const clipVideoOk = !!youTubeEmbed(clipForm?.youtubeFullUrl);

  const stats: { label: string; value: number; hint: string; Icon: LucideIcon }[] = [
    { label: 'Published', value: counts.published, hint: 'On the website now', Icon: CheckCircle2 },
    { label: 'Waiting for approval', value: counts.pending, hint: canApprove ? 'Need your review' : "With the Lead Pastor", Icon: Clock3 },
    { label: 'Drafts', value: counts.draft, hint: 'Not sent yet', Icon: FilePen },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={canEdit ? 'Media Team' : "Lead Pastor's review"}
        title="Sermons"
        intro={
          canEdit
            ? 'Add each message after the service. The Lead Pastor approves sermons before they appear on the website.'
            : 'Sermons from the Media Team wait here for your approval before they appear on the website.'
        }
        actions={
          canEdit &&
          (tab === 'sermons' ? (
            <PrimaryButton Icon={Plus} onClick={() => setSermonForm(newSermon(defaultSpeaker))}>
              Add sermon
            </PrimaryButton>
          ) : (
            <PrimaryButton Icon={Plus} onClick={() => setClipForm(newClip(defaultSpeaker))}>
              Add short clip
            </PrimaryButton>
          ))
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((s, i) => (
          <StatCard key={s.label} stat={s} index={i + 1} />
        ))}
      </div>

      <Panel {...rise(4)} bodyClassName="p-0">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedTabs
              label="What to show"
              value={tab}
              onChange={setTab}
              tabs={[
                { value: 'sermons', label: 'Sermons', count: sermons.length },
                { value: 'clips', label: 'Short clips', count: shortVideos.length },
              ]}
            />
            {tab === 'sermons' && (
              <select
                aria-label="Filter by status"
                value={filter}
                onChange={(e) => setFilter(e.target.value as typeof filter)}
                className="h-11 rounded-full border-0 bg-white pl-4 pr-9 text-sm font-semibold text-kfm-navy-ink ring-1 ring-slate-200 focus:ring-2 focus:ring-kfm-blue"
              >
                <option value="all">All sermons</option>
                <option value="pending">Waiting for approval ({counts.pending})</option>
                <option value="published">Published ({counts.published})</option>
                <option value="draft">Drafts ({counts.draft})</option>
              </select>
            )}
          </div>
          <SearchField value={query} onChange={setQuery} placeholder={tab === 'sermons' ? 'Search sermons' : 'Search clips'} />
        </div>

        {/* Sermons */}
        {tab === 'sermons' &&
          (shownSermons.length === 0 ? (
            <EmptyState Icon={Mic} title={q ? 'No sermons match your search' : filter === 'pending' ? 'Nothing waiting for approval' : 'No sermons here yet'}>
              {filter === 'pending' && !q ? 'New sermons from the Media Team will appear here.' : undefined}
            </EmptyState>
          ) : (
            <ul className="divide-y divide-slate-100">
              {shownSermons.map((s) => (
                <li key={s.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                      {s.thumbnail ? <img src={s.thumbnail} alt="" className="h-full w-full object-cover" loading="lazy" /> : <Mic className="m-auto mt-5 h-6 w-6 text-slate-300" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold text-kfm-navy-ink">{s.title}</p>
                        <StatusPill tone={STATUS[s.status].tone} dot>
                          {STATUS[s.status].label}
                        </StatusPill>
                      </div>
                      <p className="mt-1 truncate text-sm text-slate-500">
                        {[s.speaker, fmtDate(s.date), s.scripture].filter(Boolean).join(' · ')}
                      </p>
                      {s.reviewNote && s.status === 'draft' && (
                        <p className="mt-2 rounded-xl bg-[#FBF3E2] px-3 py-2 text-[13px] text-[#7A560C]">
                          <span className="font-semibold">Lead Pastor's note:</span> {s.reviewNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                    {canApprove && s.status === 'pending' && (
                      <>
                        <SecondaryButton size="sm" Icon={Undo2} onClick={() => setSendBack({ id: s.id, title: s.title, note: '' })}>
                          Send back
                        </SecondaryButton>
                        <PrimaryButton size="sm" Icon={CheckCircle2} onClick={() => app.setSermonStatus(s.id, 'published')}>
                          Approve
                        </PrimaryButton>
                      </>
                    )}
                    {canApprove && s.status === 'published' && !canEdit && (
                      <SecondaryButton size="sm" Icon={Undo2} onClick={() => setSendBack({ id: s.id, title: s.title, note: '' })}>
                        Take down
                      </SecondaryButton>
                    )}
                    {canEdit && s.status === 'draft' && (
                      <SecondaryButton size="sm" Icon={Send} onClick={() => app.setSermonStatus(s.id, 'pending')}>
                        Send for approval
                      </SecondaryButton>
                    )}
                    {canEdit && (
                      <>
                        <IconButton Icon={Pencil} label={`Edit ${s.title}`} onClick={() => setSermonForm({ ...s })} />
                        <IconButton Icon={Trash2} tone="danger" label={`Delete ${s.title}`} onClick={() => setToDelete({ kind: 'sermon', id: s.id, title: s.title })} />
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ))}

        {/* Short clips */}
        {tab === 'clips' &&
          (shownClips.length === 0 ? (
            <EmptyState Icon={Clapperboard} title={q ? 'No clips match your search' : 'No short clips yet'}>
              {!q && 'Short clips are 1–3 minute moments from a sermon, linked to the full message on YouTube.'}
            </EmptyState>
          ) : (
            <div className="grid gap-5 p-5 sm:grid-cols-2 xl:grid-cols-3">
              {shownClips.map((c) => (
                <article key={c.id} className="overflow-hidden rounded-[20px] ring-1 ring-slate-200/80">
                  <div className="relative aspect-video bg-slate-100">
                    {(youTubeThumb(c.youtubeFullUrl) || c.thumbnail) && (
                      <img src={c.thumbnail || youTubeThumb(c.youtubeFullUrl)!} alt="" className="h-full w-full object-cover" loading="lazy" />
                    )}
                    <span className="absolute bottom-3 right-3 rounded-full bg-kfm-navy/80 px-2.5 py-1 text-xs font-semibold text-white">{c.duration}</span>
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-semibold text-kfm-blue">{c.topic}</p>
                    <h3 className="mt-1 font-semibold leading-snug text-kfm-navy-ink">{c.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{c.speaker}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                      <a
                        href={youTubeWatch(c.youtubeFullUrl) ?? c.youtubeFullUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-kfm-blue hover:text-kfm-navy-ink"
                      >
                        Full message <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      {canEdit && (
                        <div className="flex">
                          <IconButton Icon={Pencil} label={`Edit ${c.title}`} onClick={() => setClipForm({ ...c })} />
                          <IconButton Icon={Trash2} tone="danger" label={`Delete ${c.title}`} onClick={() => setToDelete({ kind: 'clip', id: c.id, title: c.title })} />
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ))}
      </Panel>

      {/* ── Add / edit sermon ── */}
      <Sheet
        open={!!sermonForm}
        onClose={() => setSermonForm(null)}
        title={sermonForm?.id ? 'Edit sermon' : 'Add a sermon'}
        intro={sermonForm?.status === 'published' ? 'This sermon is on the website. Your changes show straight away.' : 'Send it for approval when it is ready.'}
        wide
        footer={
          sermonForm?.status === 'published' ? (
            <PrimaryButton type="submit" form="sermon-form" disabled={!sermonVideoOk}>
              Save changes
            </PrimaryButton>
          ) : (
            <>
              <SecondaryButton onClick={() => saveSermon('draft')} disabled={!sermonForm?.title.trim() || !sermonVideoOk}>
                Save as draft
              </SecondaryButton>
              <PrimaryButton type="submit" form="sermon-form" Icon={Send} disabled={!sermonVideoOk}>
                Send for approval
              </PrimaryButton>
            </>
          )
        }
      >
        {sermonForm && (
          <form id="sermon-form" onSubmit={submitSermon} className="grid gap-5 lg:grid-cols-[1fr_260px]">
            <div className="space-y-5">
              <Field label="Title" htmlFor="s-title">
                <input id="s-title" required className={fieldCls} value={sermonForm.title} onChange={(e) => setSermonForm({ ...sermonForm, title: e.target.value })} placeholder="e.g. The Power of Kingdom Prayer" />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Preacher" htmlFor="s-speaker">
                  <input id="s-speaker" required className={fieldCls} value={sermonForm.speaker} onChange={(e) => setSermonForm({ ...sermonForm, speaker: e.target.value })} />
                </Field>
                <Field label="Date preached" htmlFor="s-date">
                  <input id="s-date" type="date" required className={fieldCls} value={sermonForm.date} onChange={(e) => setSermonForm({ ...sermonForm, date: e.target.value })} />
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Theme" htmlFor="s-cat">
                  <select id="s-cat" className={fieldCls} value={sermonForm.category} onChange={(e) => setSermonForm({ ...sermonForm, category: e.target.value })}>
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Bible reading" hint="optional" htmlFor="s-scripture">
                  <input id="s-scripture" className={fieldCls} value={sermonForm.scripture ?? ''} onChange={(e) => setSermonForm({ ...sermonForm, scripture: e.target.value })} placeholder="e.g. Romans 10:9" />
                </Field>
              </div>
              <Field label="Short summary" hint="optional" htmlFor="s-desc">
                <textarea id="s-desc" rows={3} className={fieldCls} value={sermonForm.description} onChange={(e) => setSermonForm({ ...sermonForm, description: e.target.value })} placeholder="Two or three sentences about the message" />
              </Field>
              <Field label="YouTube link" hint="optional" htmlFor="s-video">
                <input id="s-video" type="url" className={fieldCls} value={sermonForm.videoUrl ?? ''} onChange={(e) => setSermonForm({ ...sermonForm, videoUrl: e.target.value })} placeholder="https://youtu.be/…" />
                {!sermonVideoOk && <p className="mt-2 text-[13px] text-kfm-rose-hover">That doesn't look like a YouTube link. Copy it from the Share button on YouTube.</p>}
              </Field>
              <div className="grid gap-5 sm:grid-cols-[1fr_140px]">
                <Field label="Audio link" hint="optional" htmlFor="s-audio">
                  <input id="s-audio" type="url" className={fieldCls} value={sermonForm.audioUrl ?? ''} onChange={(e) => setSermonForm({ ...sermonForm, audioUrl: e.target.value })} placeholder="https://…mp3" />
                </Field>
                <Field label="Length" hint="optional" htmlFor="s-dur">
                  <input id="s-dur" className={fieldCls} value={sermonForm.duration ?? ''} onChange={(e) => setSermonForm({ ...sermonForm, duration: e.target.value })} placeholder="45 min" />
                </Field>
              </div>
            </div>
            <Field label="Cover photo" hint={sermonForm.videoUrl && !sermonForm.thumbnail ? 'YouTube picture is used' : 'optional'}>
              <PhotoPicker value={sermonForm.thumbnail || youTubeThumb(sermonForm.videoUrl) || ''} onChange={(src) => setSermonForm({ ...sermonForm, thumbnail: src })} aspect="aspect-square" />
            </Field>
          </form>
        )}
      </Sheet>

      {/* ── Add / edit clip ── */}
      <Sheet
        open={!!clipForm}
        onClose={() => setClipForm(null)}
        title={clipForm?.id ? 'Edit short clip' : 'Add a short clip'}
        intro="A short moment from a sermon. Visitors tap it to watch the full message on YouTube."
        footer={
          <PrimaryButton type="submit" form="clip-form" disabled={!clipVideoOk}>
            {clipForm?.id ? 'Save changes' : 'Add clip'}
          </PrimaryButton>
        }
      >
        {clipForm && (
          <form id="clip-form" onSubmit={submitClip} className="space-y-5">
            <Field label="YouTube link to the full message" htmlFor="c-url">
              <input id="c-url" type="url" required className={fieldCls} value={clipForm.youtubeFullUrl} onChange={(e) => setClipForm({ ...clipForm, youtubeFullUrl: e.target.value })} placeholder="https://youtu.be/…" />
              {clipForm.youtubeFullUrl && !clipVideoOk && <p className="mt-2 text-[13px] text-kfm-rose-hover">That doesn't look like a YouTube link.</p>}
            </Field>
            {clipVideoOk && <img src={youTubeThumb(clipForm.youtubeFullUrl)!} alt="Video preview" className="aspect-video w-full rounded-2xl object-cover" />}
            <Field label="Title" htmlFor="c-title">
              <input id="c-title" required className={fieldCls} value={clipForm.title} onChange={(e) => setClipForm({ ...clipForm, title: e.target.value })} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Preacher" htmlFor="c-speaker">
                <input id="c-speaker" required className={fieldCls} value={clipForm.speaker} onChange={(e) => setClipForm({ ...clipForm, speaker: e.target.value })} />
              </Field>
              <Field label="Length" htmlFor="c-dur">
                <input id="c-dur" required className={fieldCls} value={clipForm.duration} onChange={(e) => setClipForm({ ...clipForm, duration: e.target.value })} placeholder="1:45" />
              </Field>
            </div>
            <Field label="Theme" htmlFor="c-topic">
              <select id="c-topic" className={fieldCls} value={clipForm.topic} onChange={(e) => setClipForm({ ...clipForm, topic: e.target.value })}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Key sentence from the clip" htmlFor="c-excerpt">
              <textarea id="c-excerpt" rows={3} required className={fieldCls} value={clipForm.excerpt} onChange={(e) => setClipForm({ ...clipForm, excerpt: e.target.value })} />
            </Field>
          </form>
        )}
      </Sheet>

      {/* ── Lead Pastor sends a sermon back with a note ── */}
      <Sheet
        open={!!sendBack}
        onClose={() => setSendBack(null)}
        title="Send back to the Media Team"
        intro={sendBack ? `"${sendBack.title}" will move back to drafts and leave the website until it is approved again.` : undefined}
        footer={
          <PrimaryButton
            Icon={Undo2}
            onClick={() => {
              if (!sendBack) return;
              app.setSermonStatus(sendBack.id, 'draft', sendBack.note.trim());
              setSendBack(null);
            }}
          >
            Send back
          </PrimaryButton>
        }
      >
        {sendBack && (
          <Field label="What should they change?" hint="optional" htmlFor="sb-note">
            <textarea id="sb-note" rows={4} className={fieldCls} value={sendBack.note} onChange={(e) => setSendBack({ ...sendBack, note: e.target.value })} placeholder="e.g. Please correct the Bible reading to Romans 12:1" />
          </Field>
        )}
      </Sheet>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && (toDelete.kind === 'sermon' ? app.deleteSermon(toDelete.id) : app.deleteShortVideo(toDelete.id))}
        title={`Delete this ${toDelete?.kind === 'clip' ? 'clip' : 'sermon'}?`}
      >
        "{toDelete?.title}" will be removed from the website and from this list. This can't be undone.
      </ConfirmDialog>
    </div>
  );
};
