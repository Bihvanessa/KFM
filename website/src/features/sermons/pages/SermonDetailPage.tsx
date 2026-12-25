import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calendar, Clock, Pause, Play, Share2 } from 'lucide-react';
import type { Sermon } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { DownloadButton } from '@/components/ui/buttons';
import { PageHero, SectionHeading } from '@/components/ui/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { SermonRow, fmtSermonDate, usePlaySermon } from '@/features/sermons/components/SermonRow';
import { videoEmbed } from '@/lib/video';
import fallback from '@/assets/im6.jpeg';

export const SermonDetailPage = () => {
  const { id } = useParams();
  const { sermons, downloadSermon, showToast } = useApp() as {
    sermons: Sermon[];
    downloadSermon: (s: Sermon) => void;
    showToast: (m: string, t?: string) => void;
  };
  const { isPlaying, toggle } = usePlaySermon();

  const published = sermons.filter((s) => s.status === 'published');
  const sermon = sermons.find((s) => s.id === id) || published[0];
  if (!sermon) return null;
  const related = published
    .filter((s) => s.id !== sermon.id)
    .sort((a, b) => Number(b.series === sermon.series) - Number(a.series === sermon.series))
    .slice(0, 3);
  const playing = isPlaying(sermon);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: sermon.title, url });
      else {
        await navigator.clipboard.writeText(url);
        showToast('Link copied');
      }
    } catch {
      /* user cancelled */
    }
  };

  const facts = [
    { icon: Calendar, label: 'Preached', value: fmtSermonDate(sermon.date) },
    { icon: Clock, label: 'Length', value: sermon.duration },
    { icon: BookOpen, label: 'Scripture', value: sermon.scripture },
  ].filter((f) => f.value);

  return (
    <>
      <PageHero eyebrow={sermon.series || 'Sermon'} title={sermon.title} image={sermon.thumbnail || fallback} intro={<>Preached by <span className="text-white font-semibold">{sermon.speaker}</span></>}>
        <div className="flex flex-wrap gap-3">
          {sermon.audioUrl && (<>
          <button
            onClick={() => toggle(sermon)}
            className="btn-sweep btn-main-light btn-shine-idle inline-flex items-center gap-3 h-14 pl-2 pr-7 rounded-full font-semibold"
          >
            <span className="w-10 h-10 rounded-full bg-kfm-navy-ink text-white flex items-center justify-center">
              {playing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </span>
            {playing ? 'Pause' : 'Listen now'}
          </button>
          <DownloadButton tone="light" onDownload={() => downloadSermon(sermon)} />
          </>)}
          {!sermon.audioUrl && sermon.videoUrl && (
            <a href="#watch" className="btn-sweep btn-main-light btn-shine-idle inline-flex items-center gap-3 h-14 pl-2 pr-7 rounded-full font-semibold">
              <span className="w-10 h-10 rounded-full bg-kfm-navy-ink text-white flex items-center justify-center">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </span>
              Watch the message
            </a>
          )}
        </div>
      </PageHero>

      <section className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Link to="/sermons" className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-kfm-navy-ink">
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> All sermons
          </Link>

          <div className="mt-8 grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-8 space-y-12">
              {sermon.videoUrl && (
                <Reveal className="aspect-video rounded-[24px] overflow-hidden bg-black shadow-2xl shadow-kfm-navy/20 scroll-mt-28">
                  <iframe
                    id="watch"
                    src={videoEmbed(sermon.videoUrl) ?? sermon.videoUrl}
                    title={sermon.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </Reveal>
              )}
              <Reveal>
                <h2 className="text-2xl font-semibold text-kfm-navy-ink">About this message</h2>
                <p className="mt-5 text-[18px] leading-[1.75] text-slate-600">{sermon.description}</p>
                {sermon.scripture && (
                  <blockquote className="mt-8 border-l-2 border-kfm-rose pl-6">
                    <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-kfm-rose">Key scripture</p>
                    <p className="mt-2 text-2xl font-semibold text-kfm-navy-ink">{sermon.scripture}</p>
                  </blockquote>
                )}
              </Reveal>
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-28">
              <Reveal direction="right" className="rounded-[24px] bg-kfm-ice/70 p-7 sm:p-8">
                <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-slate-500">Details</p>
                <dl className="mt-5 divide-y divide-slate-200">
                  {facts.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-center gap-4 py-4">
                      <span className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-kfm-blue">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <dt className="text-sm text-slate-500">{label}</dt>
                        <dd className="font-semibold text-kfm-navy-ink">{value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 grid gap-3">
                  <button
                    onClick={() => toggle(sermon)}
                    className="inline-flex items-center justify-center gap-2 h-12 rounded-full bg-kfm-navy-ink hover:bg-kfm-blue text-white font-semibold transition-colors"
                  >
                    {playing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                    {playing ? 'Pause audio' : 'Play audio'}
                  </button>
                  <button
                    onClick={share}
                    className="inline-flex items-center justify-center gap-2 h-12 rounded-full bg-white text-kfm-navy-ink font-semibold hover:bg-slate-100 transition-colors"
                  >
                    <Share2 className="w-4 h-4" /> Share this message
                  </button>
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="pb-24 sm:pb-28">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal>
              <SectionHeading eyebrow="Keep listening" title="More messages" />
            </Reveal>
            <ul className="mt-10 border-t border-slate-200">
              {related.map((s, i) => (
                <SermonRow key={s.id} sermon={s} index={i} />
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
};
