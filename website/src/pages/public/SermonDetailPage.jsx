import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/common/Badge';
import { SermonCard } from '../../components/public/SermonCard';

export const SermonDetailPage = () => {
  const { id } = useParams();
  const { sermons, setActiveAudio, downloadSermon } = useApp();

  const sermon = sermons.find(s => s.id === id) || sermons[0];
  const relatedSermons = sermons.filter(s => s.id !== sermon.id && s.status === 'published').slice(0, 2);

  const handlePlayAudio = () => {
    setActiveAudio({
      title: sermon.title,
      speaker: sermon.speaker,
      audioUrl: sermon.audioUrl,
      isPlaying: true
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Link to="/" className="hover:text-blue-700">Home</Link>
        <span>/</span>
        <Link to="/sermons" className="hover:text-blue-700">Sermons</Link>
        <span>/</span>
        <span className="text-slate-900 truncate max-w-xs">{sermon.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Main Sermon Details */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="primary">{sermon.series}</Badge>
              <span className="text-xs font-medium text-slate-500">• {sermon.date}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 leading-tight">
              {sermon.title}
            </h1>
            <p className="text-base font-bold text-blue-700">
              Preached by {sermon.speaker}
            </p>
          </div>

          {/* Player & Download Trigger Card */}
          <div className="bg-white border-2 border-blue-200 rounded-3xl p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-700 text-white flex items-center justify-center flex-shrink-0 shadow-lg">
                <span className="material-symbols-outlined text-3xl">headphones</span>
              </div>
              <div>
                <p className="text-xs font-extrabold text-blue-700 uppercase tracking-wider">Audio Sermon Stream & Offline MP3</p>
                <h3 className="font-extrabold text-lg text-slate-900">Listen Full Message ({sermon.duration})</h3>
                <p className="text-xs text-slate-500">Scripture Reference: {sermon.scripture}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <button
                onClick={handlePlayAudio}
                className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-blue-700 text-white font-extrabold text-sm hover:bg-blue-800 shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 touch-target"
              >
                <span className="material-symbols-outlined text-xl">play_arrow</span>
                Play Audio
              </button>
              <button
                onClick={() => downloadSermon(sermon)}
                className="w-full sm:w-auto px-5 py-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-sm border border-slate-300 transition-colors flex items-center justify-center gap-2"
                title="Download MP3 for offline listening"
              >
                <span className="material-symbols-outlined text-xl text-blue-700">download</span>
                Download MP3
              </button>
            </div>
          </div>

          {/* Video Embed Placeholder */}
          <div className="bg-black rounded-3xl overflow-hidden shadow-xl aspect-video relative">
            <iframe
              src={sermon.videoUrl}
              title={sermon.title}
              className="w-full h-full border-0"
              allowFullScreen
            ></iframe>
          </div>

          {/* Sermon Outline & Description */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">
              Sermon Notes & Transcript Summary
            </h3>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              <p className="font-semibold text-blue-700">Key Scripture Focus: {sermon.scripture}</p>
              <p>{sermon.description}</p>
              <p>
                In this anointed session, Prophet Joseph Munary emphasizes the fundamental principles of divine destiny, covenant alignment, and unwavering spiritual conviction when navigating life transitions.
              </p>
            </div>
          </div>

        </div>

        {/* Sidebar Related Sermons */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="font-extrabold text-base text-slate-900 border-b border-slate-100 pb-2">
              Related Sermons in Series
            </h3>
            <div className="space-y-4">
              {relatedSermons.map(rel => (
                <SermonCard key={rel.id} sermon={rel} />
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
