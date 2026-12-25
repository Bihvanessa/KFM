import { Link } from 'react-router-dom';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import type { Sermon } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { DownloadButton } from '@/components/ui/buttons';
import fallback from '@/assets/im6.jpeg';

export const fmtSermonDate = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** Plays a sermon in the site-wide audio player (or pauses it if it is already playing). */
export const usePlaySermon = () => {
  const { activeAudio, setActiveAudio } = useApp();
  const isPlaying = (s: Sermon) => !!activeAudio?.isPlaying && activeAudio?.audioUrl === s.audioUrl;
  const toggle = (s: Sermon) =>
    isPlaying(s)
      ? setActiveAudio({ ...activeAudio, isPlaying: false })
      : setActiveAudio({ title: s.title, speaker: s.speaker, audioUrl: s.audioUrl, isPlaying: true });
  return { isPlaying, toggle };
};

/** One line of the audio archive — podcast-style row. */
export const SermonRow = ({ sermon, index }: { sermon: Sermon; index: number }) => {
  const { downloadSermon } = useApp();
  const { isPlaying, toggle } = usePlaySermon();
  const playing = isPlaying(sermon);

  return (
    <li className="group relative grid grid-cols-[auto_1fr_auto] sm:grid-cols-[2.5rem_auto_1fr_auto] items-center gap-4 sm:gap-6 py-5 border-b border-slate-200 transition-colors">
      <span className="hidden sm:block text-sm font-semibold tabular-nums text-slate-400">{String(index + 1).padStart(2, '0')}</span>

      {sermon.audioUrl ? (
        <button
          onClick={() => toggle(sermon)}
          aria-label={playing ? `Pause ${sermon.title}` : `Play ${sermon.title}`}
          className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-kfm-navy shrink-0"
        >
          <img
            src={sermon.thumbnail || fallback}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-110"
          />
          <span
            className={`absolute inset-0 flex items-center justify-center transition-colors duration-300 ${
              playing ? 'bg-kfm-rose/85' : 'bg-kfm-navy/30 group-hover:bg-kfm-navy/55'
            }`}
          >
            {playing ? <Pause className="w-6 h-6 text-white fill-current" /> : <Play className="w-6 h-6 text-white fill-current ml-0.5" />}
          </span>
        </button>
      ) : (
        <Link
          to={`/sermons/${sermon.id}`}
          aria-label={`Watch ${sermon.title}`}
          className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-kfm-navy shrink-0"
        >
          <img
            src={sermon.thumbnail || fallback}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-110"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-kfm-navy/30 transition-colors duration-300 group-hover:bg-kfm-navy/55">
            <Play className="w-6 h-6 text-white fill-current ml-0.5" />
          </span>
        </Link>
      )}

      <div className="min-w-0">
        <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-kfm-blue truncate">
          {sermon.category || sermon.series}
        </p>
        <Link
          to={`/sermons/${sermon.id}`}
          className="mt-1 block text-lg sm:text-xl font-semibold leading-snug text-kfm-navy-ink hover:text-kfm-blue transition-colors after:absolute after:inset-0 sm:after:hidden"
        >
          {sermon.title}
        </Link>
        <p className="mt-1 text-sm text-slate-500 truncate">
          {sermon.speaker} · {fmtSermonDate(sermon.date)}
          {sermon.scripture && <span className="hidden md:inline"> · {sermon.scripture}</span>}
        </p>
      </div>

      <div className="relative z-10 flex items-center gap-2">
        {sermon.duration && <span className="hidden lg:inline mr-3 text-sm tabular-nums text-slate-500">{sermon.duration}</span>}
        {sermon.audioUrl && <DownloadButton
          variant="icon"
          onDownload={() => downloadSermon(sermon)}
          ariaLabel={`Download ${sermon.title}`}
          className="hidden sm:inline-grid"
        />}
        <Link
          to={`/sermons/${sermon.id}`}
          aria-label={`Open ${sermon.title}`}
          className="w-11 h-11 rounded-full bg-kfm-ice flex items-center justify-center text-kfm-navy-ink transition-all duration-300 group-hover:bg-kfm-blue group-hover:text-white"
        >
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:rotate-45" />
        </Link>
      </div>
    </li>
  );
};
