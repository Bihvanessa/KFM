import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Download, Play, X } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { PageHero } from '@/components/ui/PageHero';
import { Assemble } from '@/components/ui/Assemble';
import heroImg from '@/assets/k.jpeg';

interface Moment {
  id: string;
  title: string;
  caption?: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  thumbnailUrl?: string;
  duration?: string | null;
  serviceDate: string;
  serviceType?: string;
  category?: string;
}

const ALL = 'All';
const PHOTOS = 'Photos';
const VIDEOS = 'Videos';

const niceDate = (d: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : d;

/** Cloudinary files download instead of opening when asked with fl_attachment. */
const downloadUrl = (url: string) => (url.includes('res.cloudinary.com') ? url.replace('/upload/', '/upload/fl_attachment/') : url);

/** Picture for a tile: the photo itself, a video's still, or the video's first frame. */
const Thumb = ({ m, className }: { m: Moment; className: string }) =>
  m.mediaType === 'video' && !m.thumbnailUrl ? (
    <video src={`${m.mediaUrl}#t=0.5`} preload="metadata" muted playsInline className={className} />
  ) : (
    <img src={m.thumbnailUrl || m.mediaUrl} alt={m.title} loading="lazy" className={className} />
  );

const Lightbox = ({ items, index, onClose, onMove }: { items: Moment[]; index: number; onClose: () => void; onMove: (i: number) => void }) => {
  const m = items[index]!;
  const closeRef = useRef<HTMLButtonElement>(null);
  const prev = useCallback(() => onMove((index - 1 + items.length) % items.length), [index, items.length, onMove]);
  const next = useCallback(() => onMove((index + 1) % items.length), [index, items.length, onMove]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', key);
      document.body.style.overflow = overflow;
    };
  }, [onClose, prev, next]);

  // Swipe left / right on phones
  const touch = useRef<number | null>(null);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={m.title}
      className="fixed inset-0 z-[100] bg-kfm-navy/95 backdrop-blur-sm text-white flex flex-col animate-[dash-fade_0.25s_ease-out]"
      onTouchStart={(e) => (touch.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        const start = touch.current;
        const end = e.changedTouches[0]?.clientX;
        if (start != null && end != null && Math.abs(end - start) > 50) (end < start ? next : prev)();
        touch.current = null;
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 sm:px-8 h-16 shrink-0">
        <p className="text-sm text-white/60 tabular-nums">
          {index + 1} / {items.length}
        </p>
        <div className="flex items-center gap-2">
          <a
            href={downloadUrl(m.mediaUrl)}
            download
            target="_blank"
            rel="noreferrer"
            className="h-11 px-4 rounded-full ring-1 ring-white/25 hover:bg-white hover:text-kfm-navy-ink text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" /> <span className="hidden sm:inline">Download</span>
          </a>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="h-11 w-11 rounded-full ring-1 ring-white/25 hover:bg-white hover:text-kfm-navy-ink inline-flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center px-4 sm:px-20" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {m.mediaType === 'video' ? (
          <video key={m.id} src={m.mediaUrl} poster={m.thumbnailUrl || undefined} controls autoPlay playsInline className="max-w-full max-h-full rounded-2xl bg-black" />
        ) : (
          <img key={m.id} src={m.mediaUrl} alt={m.title} className="max-w-full max-h-full object-contain rounded-2xl animate-[dash-fade_0.3s_ease-out]" />
        )}
        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous"
              className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/10 hover:bg-white hover:text-kfm-navy-ink backdrop-blur inline-flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next"
              className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/10 hover:bg-white hover:text-kfm-navy-ink backdrop-blur inline-flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      <div className="shrink-0 px-4 sm:px-8 py-5 sm:py-6 max-w-3xl w-full mx-auto text-center">
        <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-sky-300">
          {[m.serviceType, niceDate(m.serviceDate)].filter(Boolean).join(' · ')}
        </p>
        <h2 className="mt-2 text-xl sm:text-2xl font-semibold">{m.title}</h2>
        {m.caption && <p className="mt-2 text-white/70 leading-relaxed line-clamp-3">{m.caption}</p>}
      </div>
    </div>
  );
};

export const GalleryPage = () => {
  const { galleryMoments } = useApp() as { galleryMoments: Moment[] };
  const [filter, setFilter] = useState(ALL);
  const [open, setOpen] = useState<number | null>(null);

  // Filters: all, photos, videos, then the categories the media team actually used.
  const filters = useMemo(() => {
    const cats = [...new Set(galleryMoments.map((m) => m.category).filter((c): c is string => !!c))];
    const hasVideos = galleryMoments.some((m) => m.mediaType === 'video');
    return [ALL, PHOTOS, ...(hasVideos ? [VIDEOS] : []), ...cats];
  }, [galleryMoments]);

  const shown = useMemo(
    () =>
      galleryMoments.filter((m) =>
        filter === ALL ? true : filter === PHOTOS ? m.mediaType === 'image' : filter === VIDEOS ? m.mediaType === 'video' : m.category === filter,
      ),
    [galleryMoments, filter],
  );

  const count = (f: string) =>
    f === ALL ? galleryMoments.length : f === PHOTOS ? galleryMoments.filter((m) => m.mediaType === 'image').length : f === VIDEOS ? galleryMoments.filter((m) => m.mediaType === 'video').length : galleryMoments.filter((m) => m.category === f).length;

  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="Moments from our services."
        accentWords={['services.']}
        image={heroImg}
        intro="Worship, prayer, the Word and fellowship — photos and short videos from our gatherings, added by the media team after each service."
      />

      <section className="py-20 sm:py-24 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div role="tablist" aria-label="Show" className="flex gap-2 overflow-x-auto pb-2 -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap [scrollbar-width:none]">
            {filters.map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`shrink-0 h-11 px-5 rounded-full text-sm font-semibold transition-all duration-300 ${
                  filter === f ? 'bg-kfm-navy-ink text-white' : 'bg-kfm-ice text-kfm-navy-ink hover:bg-slate-200'
                }`}
              >
                {f} <span className={`ml-1 tabular-nums ${filter === f ? 'text-white/60' : 'text-slate-400'}`}>{count(f)}</span>
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <div className="mt-10 rounded-[22px] bg-kfm-ice/70 px-6 py-16 text-center">
              <p className="text-xl font-semibold text-kfm-navy-ink">No photos here yet.</p>
              <p className="mt-2 text-slate-500">The media team adds new moments after every service — check back soon.</p>
            </div>
          ) : (
            <div className="mt-10 columns-1 sm:columns-2 lg:columns-3 gap-4 [column-fill:_balance]">
              {shown.map((m, i) => (
                <Assemble key={m.id} y={80} delay={(i % 3) * 0.04} className="break-inside-avoid mb-4">
                  <button type="button" onClick={() => setOpen(i)} className="group block w-full text-left" aria-label={`Open ${m.title}`}>
                    <div className="relative rounded-[22px] overflow-hidden bg-kfm-navy">
                      <Thumb m={m} className="w-full h-auto block transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-kfm-navy/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      {m.mediaType === 'video' && (
                        <>
                          <span className="absolute inset-0 flex items-center justify-center">
                            <span className="w-14 h-14 rounded-full bg-white/90 text-kfm-navy-ink flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
                              <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
                            </span>
                          </span>
                          {m.duration && (
                            <span className="absolute right-3 top-3 px-2.5 py-1 rounded-full bg-kfm-navy/70 text-white text-xs font-semibold tabular-nums backdrop-blur">{m.duration}</span>
                          )}
                        </>
                      )}
                      <span className="absolute left-4 right-4 bottom-4 text-white text-sm leading-snug opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 line-clamp-2">
                        {m.caption}
                      </span>
                    </div>
                    <div className="mt-3 px-1 flex items-baseline justify-between gap-3">
                      <p className="font-semibold text-kfm-navy-ink leading-snug group-hover:text-kfm-blue transition-colors line-clamp-1">{m.title}</p>
                      <p className="shrink-0 text-sm text-slate-500 tabular-nums">{niceDate(m.serviceDate)}</p>
                    </div>
                  </button>
                </Assemble>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="pb-24 sm:pb-28 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <Assemble y={90}>
            <div className="rounded-[30px] bg-kfm-navy text-white p-8 sm:p-12 lg:p-14 flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="max-w-2xl">
                <p className="text-[12px] font-bold uppercase tracking-[0.24em] text-sky-300">Share your moments</p>
                <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] font-medium tracking-tight">Took a good photo at service?</h2>
                <p className="mt-4 text-white/70 leading-relaxed">Send your photos or short clips to the media team, and we may add them to the gallery.</p>
              </div>
              <Link to="/contact" className="group btn-sweep btn-main-light h-14 px-7 rounded-full font-semibold inline-flex items-center gap-2 self-start md:self-auto">
                Contact the media team <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Assemble>
        </div>
      </section>

      {open !== null && shown[open] && <Lightbox items={shown} index={open} onClose={() => setOpen(null)} onMove={setOpen} />}
    </>
  );
};
