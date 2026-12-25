import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play, Search, X } from 'lucide-react';
import { SOCIAL_LINKS, type Sermon } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Modal } from '@/components/ui/Modal';
import { SocialIcon } from '@/components/ui/SocialIcon';
import { PageHero, SectionHeading } from '@/components/ui/PageHero';
import { Assemble } from '@/components/ui/Assemble';
import { DownloadButton, SwapContent } from '@/components/ui/buttons';
import { SermonRow, fmtSermonDate, usePlaySermon } from '@/features/sermons/components/SermonRow';
import { videoSite } from '@/lib/video';
import heroImg from '@/assets/im6.jpeg';

interface Clip {
  id: string;
  title: string;
  speaker: string;
  duration: string;
  topic: string;
  excerpt: string;
  youtubeFullUrl: string;
  embedUrl: string;
  thumbnail: string;
}

const ARMS = ['Study of the Word', 'Prayer & Intercession', 'Fasting & Consecration', 'Charity & Compassion'];
/** Where full services are posted: the church Facebook page first (they rarely use YouTube). Hidden until set in brand.ts. */
const CHANNEL = (['facebook', 'youtube'] as const)
  .map((key) => SOCIAL_LINKS.find((s) => s.key === key))
  .find((s) => s?.url);

export const SermonsPage = () => {
  const { sermons, shortVideos: allClips, downloadSermon } = useApp() as {
    sermons: Sermon[];
    shortVideos: Clip[];
    downloadSermon: (s: Sermon) => void;
  };
  // Only clips with a working Facebook or YouTube link are shown to visitors
  const shortVideos = allClips.filter((c) => c.embedUrl);
  const { isPlaying, toggle } = usePlaySermon();
  const [query, setQuery] = useState('');
  const [arm, setArm] = useState('All');
  const [speaker, setSpeaker] = useState('All');
  const [clip, setClip] = useState<Clip | null>(null);

  const published = sermons.filter((s) => s.status === 'published');
  const latest = published[0];
  const speakers = useMemo(() => [...new Set(published.map((s) => s.speaker))], [published]);

  const q = query.trim().toLowerCase();
  const archive = published.filter(
    (s) =>
      (!q || [s.title, s.description, s.scripture, s.speaker].some((v) => v?.toLowerCase().includes(q))) &&
      (arm === 'All' || s.category === arm) &&
      (speaker === 'All' || s.speaker === speaker),
  );
  const filtered = q !== '' || arm !== 'All' || speaker !== 'All';
  const reset = () => {
    setQuery('');
    setArm('All');
    setSpeaker('All');
  };

  return (
    <>
      <PageHero
        eyebrow="Sermons & teachings"
        title="Messages that build faith."
        accentWords={['faith.']}
        image={heroImg}
        intro="Teachings from the pulpit of KFM Global — watch short clips, stream full messages or download them for the road."
        footer={
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-wrap gap-x-10 gap-y-3 text-sm">
            {[
              [published.length, 'Full messages'],
              [shortVideos.length, 'Short clips'],
              [speakers.length, 'Ministers'],
            ].map(([n, l]) => (
              <p key={l} className="flex items-baseline gap-2">
                <span className="text-2xl font-semibold tabular-nums">{n}</span>
                <span className="text-white/60">{l}</span>
              </p>
            ))}
            {CHANNEL && (
              <a href={CHANNEL.url} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-2 font-semibold text-white/85 hover:text-white">
                <SocialIcon name={CHANNEL.key} className="w-5 h-5" /> <span className="link-underline">Our {CHANNEL.label} page</span>
              </a>
            )}
          </div>
        }
      >
        {latest && (
          <div className="flex flex-wrap gap-3">
            {latest.audioUrl ? (
              <button
                onClick={() => toggle(latest)}
                className="btn-sweep btn-main-light btn-shine-idle group inline-flex items-center gap-3 h-14 pl-2 pr-7 rounded-full font-semibold"
              >
                <span className="w-10 h-10 rounded-full bg-kfm-navy-ink text-white flex items-center justify-center">
                  {isPlaying(latest) ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </span>
                {isPlaying(latest) ? 'Pause latest message' : 'Play latest message'}
              </button>
            ) : (
              <Link
                to={`/sermons/${latest.id}`}
                className="btn-sweep btn-main-light btn-shine-idle group inline-flex items-center gap-3 h-14 pl-2 pr-7 rounded-full font-semibold"
              >
                <span className="w-10 h-10 rounded-full bg-kfm-navy-ink text-white flex items-center justify-center">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </span>
                Watch latest message
              </Link>
            )}
            <a href="#archive" className="btn-swap btn-swap--light h-14">
              <SwapContent>Browse the archive</SwapContent>
            </a>
          </div>
        )}
      </PageHero>

      {/* Latest message */}
      {latest && (
        <section className="py-24 sm:py-28 overflow-x-clip">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <Assemble x={-280} rotate={-5} scale={0.88} className="lg:col-span-7">
              <Link to={`/sermons/${latest.id}`} className="group relative block rounded-[26px] overflow-hidden aspect-[16/10] bg-kfm-navy">
                <img src={latest.thumbnail} alt="" className="w-full h-full object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-kfm-navy/70 via-transparent to-transparent" />
                <span className="absolute left-6 top-6 px-3.5 py-1.5 rounded-full bg-white text-kfm-navy-ink text-[12px] font-bold uppercase tracking-[0.14em]">
                  Latest
                </span>
                <span className="absolute left-6 bottom-6 right-6 flex items-end justify-between text-white">
                  <span className="text-sm text-white/80">{latest.duration}</span>
                  <span className="w-16 h-16 rounded-full bg-white text-kfm-navy-ink flex items-center justify-center shadow-xl transition-all duration-500 group-hover:scale-110 group-hover:bg-kfm-blue group-hover:text-white">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </span>
                </span>
              </Link>
            </Assemble>
            <Assemble x={240} y={40} delay={0.08} className="lg:col-span-5">
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-kfm-blue">
                {latest.series} · {fmtSermonDate(latest.date)}
              </p>
              <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.05] font-semibold tracking-tight text-kfm-navy-ink">
                {latest.title}
              </h2>
              <p className="mt-3 text-slate-500">
                {latest.speaker}
                {latest.scripture && <> · <span className="text-kfm-navy-ink font-medium">{latest.scripture}</span></>}
              </p>
              <p className="mt-6 text-[17px] leading-relaxed text-slate-600">{latest.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {latest.audioUrl && (
                  <>
                    <button
                      onClick={() => toggle(latest)}
                      className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-kfm-navy-ink hover:bg-kfm-blue text-white font-semibold transition-colors"
                    >
                      {isPlaying(latest) ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                      {isPlaying(latest) ? 'Pause' : 'Listen now'}
                    </button>
                    <DownloadButton onDownload={() => downloadSermon(latest)} />
                  </>
                )}
                <Link to={`/sermons/${latest.id}`} className="group inline-flex items-center gap-2 h-12 px-2 font-semibold text-kfm-navy-ink">
                  <span className="link-underline">Notes & video</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </Assemble>
          </div>
        </section>
      )}

      {/* Short clips */}
      {shortVideos.length > 0 && (
        <section className="mx-1.5 sm:mx-3 rounded-[22px] sm:rounded-[30px] bg-kfm-navy text-white py-24 sm:py-28 overflow-hidden">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <Assemble x={-160}><div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div>
                <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] text-sky-300">
                  <span className="w-10 h-px bg-sky-300" /> In a minute or two
                </p>
                <h2 className="mt-4 font-display text-[clamp(2.1rem,4.2vw,3.25rem)] leading-[1.02] font-semibold tracking-tight">Short clips</h2>
              </div>
              {CHANNEL && (
                <a href={CHANNEL.url} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 font-semibold text-white/85 hover:text-white">
                  <span className="link-underline">Full services on {CHANNEL.label}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
              )}
            </div></Assemble>

            <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {shortVideos.map((c, i) => (
                <Assemble key={c.id} y={170 + (i % 4) * 30} rotate={i % 2 ? 8 : -8} scale={0.8} delay={(i % 4) * 0.06}>
                  <button onClick={() => setClip(c)} className="group block w-full text-left">
                    <span className="relative block aspect-[4/5] rounded-[20px] overflow-hidden bg-kfm-navy-mid">
                      <img src={c.thumbnail} alt="" loading="lazy" className="w-full h-full object-cover opacity-90 transition-all duration-[1.2s] ease-out-expo group-hover:scale-110 group-hover:opacity-100" />
                      <span className="absolute inset-0 bg-gradient-to-t from-kfm-navy via-kfm-navy/10 to-transparent" />
                      <span className="absolute left-4 top-4 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-semibold">{c.duration}</span>
                      <span className="absolute right-4 top-4 w-11 h-11 rounded-full bg-white text-kfm-navy-ink flex items-center justify-center transition-all duration-500 group-hover:bg-kfm-blue group-hover:text-white group-hover:scale-110">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </span>
                      <span className="absolute inset-x-4 bottom-4">
                        <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-sky-300">{c.topic}</span>
                        <span className="mt-1.5 block text-lg font-semibold leading-snug">{c.title}</span>
                        <span className="mt-1 block text-sm text-white/60">{c.speaker}</span>
                      </span>
                    </span>
                  </button>
                </Assemble>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Archive */}
      <section id="archive" className="py-24 sm:py-28 scroll-mt-24 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <Assemble y={70}><div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <SectionHeading eyebrow="Archive" title="Every message">
              Search by title, scripture or minister, or filter by the four arms of our ministry.
            </SectionHeading>
            <label className="relative block w-full lg:w-[360px]">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search messages…"
                aria-label="Search messages"
                className="w-full h-14 pl-12 pr-5 rounded-full border border-slate-200 bg-white text-[15px] outline-none transition focus:border-kfm-navy-ink focus:ring-4 focus:ring-kfm-blue/10"
              />
            </label>
          </div></Assemble>

          <Assemble x={-120} delay={0.06} className="mt-10"><div className="flex flex-wrap items-center gap-2">
            {['All', ...ARMS].map((a) => (
              <button
                key={a}
                onClick={() => setArm(a)}
                className={`h-10 px-5 rounded-full text-sm font-semibold transition-all duration-300 ${
                  arm === a ? 'bg-kfm-navy-ink text-white' : 'bg-kfm-ice text-kfm-navy-ink hover:bg-slate-200'
                }`}
              >
                {a === 'All' ? 'All messages' : a}
              </button>
            ))}
            <select
              value={speaker}
              onChange={(e) => setSpeaker(e.target.value)}
              aria-label="Filter by minister"
              className="h-10 pl-4 pr-9 rounded-full border border-slate-200 bg-white text-sm font-semibold text-kfm-navy-ink outline-none sm:ml-auto"
            >
              <option value="All">All ministers</option>
              {speakers.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div></Assemble>

          {published.length === 0 ? (
            <div className="mt-6 rounded-[22px] bg-kfm-ice/70 px-6 py-16 text-center">
              <p className="text-xl font-semibold text-kfm-navy-ink">Messages are coming soon.</p>
              <p className="mt-2 text-slate-500">Sermons will appear here as soon as the Media Team posts them.</p>
            </div>
          ) : archive.length > 0 ? (
            <ul className="mt-6 border-t border-slate-200">
              {archive.map((s, i) => (
                <SermonRow key={s.id} sermon={s} index={i} />
              ))}
            </ul>
          ) : (
            <div className="mt-6 rounded-[22px] bg-kfm-ice/70 px-6 py-16 text-center">
              <p className="text-xl font-semibold text-kfm-navy-ink">No messages match that search.</p>
              <p className="mt-2 text-slate-500">Try another word or clear the filters.</p>
            </div>
          )}
          {filtered && (
            <button onClick={reset} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-kfm-blue">
              <X className="w-4 h-4" /> Clear filters
            </button>
          )}
        </div>
      </section>

      <Modal isOpen={!!clip} onClose={() => setClip(null)} title={clip?.title ?? ''} maxWidth="max-w-3xl">
        {clip && (
          <div className="space-y-5">
            <div className="aspect-video rounded-2xl overflow-hidden bg-black">
              <iframe
                src={clip.embedUrl}
                title={clip.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <p className="text-slate-600 leading-relaxed">“{clip.excerpt}”</p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                {clip.speaker} · {clip.topic}
              </p>
              <a
                href={clip.youtubeFullUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-sweep btn-main inline-flex items-center gap-2 h-12 px-6 rounded-full font-semibold"
              >
                <SocialIcon name={videoSite(clip.youtubeFullUrl) === 'Facebook' ? 'facebook' : 'youtube'} className="w-5 h-5" /> Watch the full sermon
              </a>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
