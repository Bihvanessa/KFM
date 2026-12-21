import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';

export const AudioPlayer = () => {
  const { activeAudio, setActiveAudio } = useApp();
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    if (activeAudio) {
      setIsPlaying(true);
      setCurrentTime(0);
      if (audioRef.current) {
        audioRef.current.play().catch(e => console.log('Audio autoplay prevented:', e));
      }
    }
  }, [activeAudio]);

  if (!activeAudio) return null;

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleSeek = (e) => {
    const time = Number(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const formatTime = (secs) => {
    if (isNaN(secs) || secs === 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed bottom-16 md:bottom-4 left-4 right-4 md:left-auto md:right-8 md:max-w-md z-40 bg-surface-container-lowest border border-primary/30 rounded-2xl shadow-2xl p-4 flex flex-col gap-2 transition-all animate-slideUp">
      <audio
        ref={audioRef}
        src={activeAudio.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined">{isPlaying ? 'graphic_eq' : 'equalizer'}</span>
          </div>
          <div className="truncate">
            <h4 className="font-bold text-sm text-on-surface truncate">{activeAudio.title}</h4>
            <p className="text-xs text-on-surface-variant truncate">{activeAudio.speaker}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={togglePlay}
            className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary-hover transition-colors touch-target"
            aria-label={isPlaying ? 'Pause sermon' : 'Play sermon'}
          >
            <span className="material-symbols-outlined">{isPlaying ? 'pause' : 'play_arrow'}</span>
          </button>
          <button
            onClick={() => setActiveAudio(null)}
            className="p-2 text-on-surface-variant hover:text-on-surface rounded-full transition-colors"
            aria-label="Close audio player"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      </div>

      {/* Scrubber */}
      <div className="flex items-center gap-2 text-xs text-on-surface-variant font-mono">
        <span>{formatTime(currentTime)}</span>
        <input
          type="range"
          min="0"
          max={duration || 100}
          value={currentTime}
          onChange={handleSeek}
          className="w-full accent-primary h-1 bg-surface-container-high rounded-lg cursor-pointer"
        />
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
};
