import { useEffect, useRef, useState } from 'react';
import { AudioLines, Pause, Play, X } from 'lucide-react';
import { useApp } from '@/app/AppContext';

const formatTime = (secs) => {
  if (!Number.isFinite(secs) || secs <= 0) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

/** Small sermon player that stays at the bottom of the screen while visitors move between pages. */
export const AudioPlayer = () => {
  const { activeAudio, setActiveAudio } = useApp();
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    if (!activeAudio) return;
    setIsPlaying(true);
    setCurrentTime(0);
    audioRef.current?.play().catch(() => setIsPlaying(false)); // the phone may block autoplay: show "Play"
  }, [activeAudio]);

  if (!activeAudio) return null;

  const togglePlay = () => {
    const a = audioRef.current;
    if (!a) return;
    if (isPlaying) a.pause();
    else a.play().catch(() => {});
    setIsPlaying(!isPlaying);
  };

  const onTime = () => {
    const a = audioRef.current;
    if (!a) return;
    setCurrentTime(a.currentTime);
    setDuration(a.duration || 0);
  };

  const seek = (e) => {
    const t = Number(e.target.value);
    setCurrentTime(t);
    if (audioRef.current) audioRef.current.currentTime = t;
  };

  return (
    <div
      role="region"
      aria-label="Sermon player"
      className="fixed bottom-24 lg:bottom-5 left-3 right-3 md:left-auto md:right-6 md:w-[26rem] z-40 rounded-[22px] bg-white shadow-2xl shadow-kfm-navy/20 ring-1 ring-slate-200 p-4 animate-slideUp"
    >
      <audio ref={audioRef} src={activeAudio.audioUrl} onTimeUpdate={onTime} onLoadedMetadata={onTime} onEnded={() => setIsPlaying(false)} />

      <div className="flex items-center gap-3">
        <span className="w-11 h-11 rounded-full bg-kfm-ice text-kfm-blue flex items-center justify-center shrink-0">
          <AudioLines className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : ''}`} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-[15px] text-kfm-navy-ink truncate">{activeAudio.title}</p>
          <p className="text-sm text-slate-500 truncate">{activeAudio.speaker}</p>
        </div>
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause sermon' : 'Play sermon'}
          className="w-11 h-11 rounded-full bg-kfm-navy-ink text-white flex items-center justify-center hover:bg-kfm-blue transition-colors shrink-0"
        >
          {isPlaying ? <Pause className="w-5 h-5" fill="currentColor" /> : <Play className="w-5 h-5 ml-0.5" fill="currentColor" />}
        </button>
        <button
          type="button"
          onClick={() => setActiveAudio(null)}
          aria-label="Close sermon player"
          className="w-10 h-10 rounded-full text-slate-500 hover:bg-kfm-ice hover:text-kfm-navy-ink flex items-center justify-center transition-colors shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs text-slate-500 tabular-nums">
        <span className="w-9">{formatTime(currentTime)}</span>
        <input
          type="range"
          min="0"
          max={duration || 100}
          step="1"
          value={currentTime}
          onChange={seek}
          aria-label="Position in the sermon"
          className="flex-1 h-1 accent-kfm-navy-ink cursor-pointer"
        />
        <span className="w-9 text-right">{formatTime(duration)}</span>
      </div>
    </div>
  );
};
