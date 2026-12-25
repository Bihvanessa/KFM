import { useState, type FormEvent } from 'react';
import { ExternalLink, Play, Radio, Save, Square } from 'lucide-react';
import type { Livestream } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { videoEmbed, videoSite, videoThumb } from '@/lib/video';
import { Field, fieldCls, PageHeader, Panel, rise } from '@/features/dashboard/ui/kit';
import { ConfirmDialog, PrimaryButton, SecondaryButton, UnsavedNote } from '@/features/dashboard/ui/overlays';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

const STEPS = [
  'Start the live stream on the church Facebook page (or YouTube).',
  'Open the live video, tap Share, then Copy link.',
  'Paste the link here and press Save.',
  'Press Go live. The website shows the stream with a red LIVE sign.',
  'After the service, press End stream.',
];

/** FR05: what visitors see on the website's Watch Live page. */
export const LivestreamMgmtPage = () => {
  const { livestream, updateLivestream } = useApp() as unknown as {
    livestream: Livestream & { updatedBy?: string };
    updateLivestream: (d: Partial<Livestream>) => void;
  };
  const [title, setTitle] = useState(livestream.title);
  const [url, setUrl] = useState(livestream.embedUrl);
  const [playing, setPlaying] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);

  const embed = videoEmbed(url);
  const thumb = videoThumb(url);
  const site = videoSite(url) ?? 'Facebook';
  const dirty = title.trim() !== livestream.title || (embed ?? url) !== livestream.embedUrl;
  const live = livestream.isLive;

  const save = (e?: FormEvent) => {
    e?.preventDefault();
    if (!embed) return;
    updateLivestream({ title: title.trim(), embedUrl: embed });
  };
  const goLive = () => {
    if (!embed) return;
    updateLivestream({ title: title.trim(), embedUrl: embed, isLive: true });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Media Team"
        title="Livestream"
        intro="What visitors see on the website when a service is streaming."
        actions={
          <a href="/" target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-kfm-navy-ink ring-1 ring-slate-200 hover:ring-kfm-navy-ink">
            View website <ExternalLink className="h-4 w-4" />
          </a>
        }
      />

      {/* On air / off air */}
      <section
        {...rise(1)}
        className={cx(
          'dash-rise flex flex-col gap-6 rounded-[22px] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8',
          live ? 'bg-kfm-navy-ink text-white' : 'bg-white ring-1 ring-slate-200/70',
        )}
      >
        <div className="flex items-center gap-5">
          <span className={cx('grid h-14 w-14 shrink-0 place-items-center rounded-full', live ? 'bg-white/10' : 'bg-slate-100 text-slate-400')}>
            {live ? <span className="dash-live-dot" /> : <Radio className="h-6 w-6" />}
          </span>
          <div>
            <p className={cx('text-[11px] font-bold uppercase tracking-[0.22em]', live ? 'text-white/60' : 'text-slate-400')}>{live ? 'On air' : 'Off air'}</p>
            <p className="mt-1 font-display text-2xl leading-tight sm:text-[1.9rem]">{live ? livestream.title : 'Nothing is streaming'}</p>
            <p className={cx('mt-1 text-sm', live ? 'text-white/60' : 'text-slate-500')}>
              {live ? 'Visitors can watch it on the website now.' : 'The website shows the latest sermons instead.'}
            </p>
          </div>
        </div>
        {live ? (
          <button
            type="button"
            onClick={() => setConfirmEnd(true)}
            className="btn-main-light inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold"
          >
            <Square className="h-4 w-4" /> End stream
          </button>
        ) : (
          <PrimaryButton onClick={goLive} disabled={!embed} Icon={Radio}>
            Go live
          </PrimaryButton>
        )}
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_380px]">
        <Panel title="Stream details" {...rise(2)}>
          <form onSubmit={save} className="space-y-5">
            <Field label="Title shown to visitors" htmlFor="ls-title">
              <input id="ls-title" required className={fieldCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Sunday Celebration Service" />
            </Field>
            <Field label="Live video link (Facebook or YouTube)" htmlFor="ls-url">
              <input
                id="ls-url"
                type="url"
                required
                className={fieldCls}
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setPlaying(false);
                }}
                placeholder="https://www.facebook.com/…/videos/…"
              />
              <p className={cx('mt-2 text-[13px]', url && !embed ? 'text-kfm-rose-hover' : 'text-slate-500')}>
                {url && !embed ? "That doesn't look like a Facebook or YouTube video link. Open the live video, tap Share, then Copy link." : 'Facebook video and live links work, and so do YouTube links. The video must be public.'}
              </p>
            </Field>

            {/* Preview: just the picture until someone presses play, to save mobile data */}
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-kfm-navy-ink">
              {embed && playing ? (
                <iframe
                  src={`${embed}${embed.includes('?') ? '&' : '?'}autoplay=1`}
                  title="Livestream preview"
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : embed ? (
                <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0">
                  {thumb && <img src={thumb} alt="" className="h-full w-full object-cover opacity-80 transition-opacity group-hover:opacity-100" />}
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-kfm-navy-ink shadow-lg transition-transform group-hover:scale-105">
                      <Play className="h-4 w-4 fill-current" /> Play preview
                    </span>
                  </span>
                </button>
              ) : (
                <p className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-white/50">Paste a Facebook or YouTube link to see a preview</p>
              )}
            </div>

            <div className="flex flex-col-reverse gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <UnsavedNote
                dirty={dirty}
                saved={livestream.updatedAt ? `Saved ${livestream.updatedAt}${livestream.updatedBy ? ` by ${livestream.updatedBy}` : ''}` : undefined}
              />
              <SecondaryButton type="submit" Icon={Save} disabled={!embed || !dirty}>
                Save
              </SecondaryButton>
            </div>
          </form>
        </Panel>

        <Panel title="On Sunday" {...rise(3)}>
          <ol className="space-y-4">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-3.5 text-sm leading-relaxed text-slate-600">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-kfm-blue-mist text-xs font-bold text-kfm-blue">{i + 1}</span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <ConfirmDialog
        open={confirmEnd}
        onClose={() => setConfirmEnd(false)}
        onConfirm={() => updateLivestream({ isLive: false })}
        title="End the stream on the website?"
        confirmLabel="End stream"
        danger={false}
      >
        The LIVE sign disappears from the website. Remember to also end the stream on {site}.
      </ConfirmDialog>
    </div>
  );
};
