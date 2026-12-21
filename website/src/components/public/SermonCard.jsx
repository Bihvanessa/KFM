import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Badge } from '../common/Badge';

export const SermonCard = ({ sermon }) => {
  const { setActiveAudio, downloadSermon } = useApp();

  const playSermon = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveAudio({
      title: sermon.title,
      speaker: sermon.speaker,
      audioUrl: sermon.audioUrl,
      isPlaying: true
    });
  };

  const handleDownload = (e) => {
    e.preventDefault();
    e.stopPropagation();
    downloadSermon(sermon);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:border-blue-300 transition-all group flex flex-col h-full">
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
        <img
          src={sermon.thumbnail}
          alt={sermon.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-4 justify-between">
          <Badge variant="primary" className="bg-white/90 text-blue-900 font-extrabold border-none backdrop-blur-md">
            {sermon.series}
          </Badge>

          {/* Action buttons on thumbnail: Play & Download */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="w-10 h-10 rounded-full bg-white/90 text-slate-800 flex items-center justify-center shadow-lg hover:bg-white active:scale-95 transition-all"
              title="Download Sermon Audio (MP3)"
            >
              <span className="material-symbols-outlined text-lg text-slate-900">download</span>
            </button>
            <button
              onClick={playSermon}
              className="w-11 h-11 rounded-full bg-blue-700 text-white flex items-center justify-center shadow-lg hover:bg-blue-800 active:scale-95 transition-all touch-target"
              title="Listen Now"
            >
              <span className="material-symbols-outlined text-2xl">play_arrow</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col justify-between flex-grow space-y-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-600 mb-1 font-semibold">
            <span className="material-symbols-outlined text-sm text-blue-700">calendar_today</span>
            <span>{sermon.date}</span>
            <span>•</span>
            <span className="material-symbols-outlined text-sm text-blue-700">schedule</span>
            <span>{sermon.duration}</span>
          </div>

          <h3 className="font-black text-base text-slate-900 leading-snug group-hover:text-blue-700 transition-colors line-clamp-2">
            {sermon.title}
          </h3>

          <p className="text-xs font-bold text-blue-700 mt-1">
            {sermon.speaker}
          </p>

          <p className="text-xs text-slate-600 line-clamp-2 mt-2 font-medium">
            {sermon.description}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={handleDownload}
            className="text-xs font-bold text-slate-700 hover:text-blue-700 flex items-center gap-1 py-1 px-2.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 transition-colors"
          >
            <span className="material-symbols-outlined text-sm text-blue-700">download</span>
            Download MP3
          </button>

          <Link
            to={`/sermons/${sermon.id}`}
            className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-0.5"
          >
            Details
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
