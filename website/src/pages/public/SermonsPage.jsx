import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SermonCard } from '../../components/public/SermonCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const SermonsPage = () => {
  const { sermons, shortVideos } = useApp();
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'videos', 'audio'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSpeaker, setSelectedSpeaker] = useState('All');
  const [previewClip, setPreviewClip] = useState(null);

  const publishedSermons = sermons.filter(s => s.status === 'published');
  
  const categories = ['All', 'Study of the Word', 'Prayer & Intercession', 'Fasting & Consecration', 'Charity & Compassion', 'Kingdom Destiny'];
  const speakers = ['All', ...new Set(publishedSermons.map(s => s.speaker))];

  // Filter Audio Sermons
  const filteredAudioSermons = publishedSermons.filter(sermon => {
    const matchesSearch = sermon.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          sermon.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          sermon.scripture.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || sermon.category === selectedCategory;
    const matchesSpeaker = selectedSpeaker === 'All' || sermon.speaker === selectedSpeaker;
    return matchesSearch && matchesCategory && matchesSpeaker;
  });

  // Filter Short Videos
  const filteredClips = shortVideos.filter(clip => {
    const matchesSearch = clip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          clip.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          clip.topic.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* 1. PAGE HEADER */}
      <div className="space-y-3 text-center sm:text-left">
        <Badge variant="primary">SPIRITUAL MANNA & EXEGESIS</Badge>
        <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
          Sermons & Spiritual Teachings
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl font-medium">
          Equipping disciples through deep expositions of God’s Word. Divided into short video clips linking to full YouTube sermons, and complete searchable audio teachings.
        </p>

        {/* View Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all ${
              activeTab === 'all'
                ? 'bg-blue-700 text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Messages & Media
          </button>
          <button
            onClick={() => setActiveTab('videos')}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'videos'
                ? 'bg-red-600 text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span className="material-symbols-outlined text-sm">smart_display</span>
            Short Video Clips (YouTube Links)
          </button>
          <button
            onClick={() => setActiveTab('audio')}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'audio'
                ? 'bg-blue-700 text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span className="material-symbols-outlined text-sm">graphic_eq</span>
            Deep Audio Teachings (Study of the Word)
          </button>
        </div>
      </div>

      {/* 2. SECTION 1: SHORT VIDEO CLIPS (Containing YouTube Full Links) */}
      {(activeTab === 'all' || activeTab === 'videos') && (
        <section className="space-y-6 pt-4 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                <span className="text-xs font-black text-red-600 uppercase tracking-widest">SECTION 1 • VIDEO SNIPPETS</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                Short Video Clips & Excerpts
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                Quick spiritual insights with direct links to watch the complete message on our official YouTube channel.
              </p>
            </div>
            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-full bg-red-50 text-red-700 font-extrabold text-xs hover:bg-red-100 transition-colors flex items-center gap-1.5 border border-red-200"
            >
              <span className="material-symbols-outlined text-base">video_library</span>
              Visit KFM YouTube Channel
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredClips.map(clip => (
              <div
                key={clip.id}
                className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                {/* Thumbnail */}
                <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden cursor-pointer" onClick={() => setPreviewClip(clip)}>
                  <img
                    src={clip.thumbnail}
                    alt={clip.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent flex flex-col justify-between p-4">
                    <span className="self-start px-2.5 py-1 rounded-full bg-red-600 text-white font-black text-[10px] tracking-wider uppercase shadow">
                      {clip.topic}
                    </span>
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md bg-black/70 text-white font-mono text-[10px] font-bold">
                        ⏱ {clip.duration}
                      </span>
                      <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-xl">play_arrow</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 flex flex-col justify-between flex-1 space-y-3">
                  <div>
                    <h3 className="font-black text-sm text-slate-900 line-clamp-2 leading-snug group-hover:text-blue-700 transition-colors">
                      {clip.title}
                    </h3>
                    <p className="text-[11px] font-bold text-blue-700 mt-1">
                      {clip.speaker}
                    </p>
                    <p className="text-xs text-slate-600 mt-2 line-clamp-2 italic font-medium">
                      "{clip.excerpt}"
                    </p>
                  </div>

                  {/* YouTube Link Button */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <a
                      href={clip.youtubeFullUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow transition-all active:scale-95 touch-target"
                    >
                      <span className="material-symbols-outlined text-base">smart_display</span>
                      Watch Full on YouTube
                    </a>
                    <button
                      onClick={() => setPreviewClip(clip)}
                      className="w-full py-1.5 text-center text-xs font-bold text-slate-600 hover:text-blue-700"
                    >
                      Preview Clip Excerpt
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. SECTION 2: AUDIO MESSAGES & IN-DEPTH TEACHINGS */}
      {(activeTab === 'all' || activeTab === 'audio') && (
        <section className="space-y-6 pt-6 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-700"></span>
                <span className="text-xs font-black text-blue-700 uppercase tracking-widest">SECTION 2 • STUDY OF THE WORD</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                Audio Teachings Archive
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                Stream and download full-length theological and spiritual messages organized by category and series.
              </p>
            </div>
          </div>

          {/* Search & Category Filter Toolbar */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2 relative">
                <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-500">search</span>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search audio sermons by title, topic, scripture..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-700 outline-none font-medium text-slate-900"
                />
              </div>

              <div>
                <select
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-700 outline-none font-bold text-slate-900"
                >
                  {categories.map(c => (
                    <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={selectedSpeaker}
                  onChange={e => setSelectedSpeaker(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-700 outline-none font-bold text-slate-900"
                >
                  <option value="All">All Speakers</option>
                  {speakers.filter(s => s !== 'All').map(sp => (
                    <option key={sp} value={sp}>{sp}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Category Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
              <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider mr-2">Filter by 4 Arms:</span>
              {['Study of the Word', 'Prayer & Intercession', 'Fasting & Consecration', 'Charity & Compassion'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(selectedCategory === cat ? 'All' : cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-blue-700 text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Audio Sermons Grid */}
          {filteredAudioSermons.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredAudioSermons.map(sermon => (
                <SermonCard key={sermon.id} sermon={sermon} />
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-slate-50 rounded-3xl border border-slate-200 space-y-3">
              <span className="material-symbols-outlined text-5xl text-slate-400">graphic_eq</span>
              <h3 className="text-lg font-black text-slate-900">No audio teachings match your search</h3>
              <p className="text-xs text-slate-600">Try adjusting your category filter or keyword.</p>
              <button
                onClick={() => { setSearchTerm(''); setSelectedCategory('All'); setSelectedSpeaker('All'); }}
                className="px-4 py-2 rounded-full bg-blue-700 text-white text-xs font-bold shadow"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </section>
      )}

      {/* SHORT VIDEO PREVIEW MODAL */}
      <Modal
        isOpen={!!previewClip}
        onClose={() => setPreviewClip(null)}
        title={previewClip ? previewClip.title : ''}
      >
        {previewClip && (
          <div className="space-y-4 text-xs font-semibold">
            <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow">
              <iframe
                src={previewClip.embedUrl}
                title={previewClip.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-blue-700">{previewClip.speaker}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                  {previewClip.topic} • {previewClip.duration}
                </span>
              </div>
              <p className="text-xs text-slate-700 font-medium leading-relaxed italic">
                "{previewClip.excerpt}"
              </p>
            </div>

            <div className="pt-2">
              <a
                href={previewClip.youtubeFullUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow"
              >
                <span className="material-symbols-outlined text-lg">open_in_new</span>
                Watch Complete Long Sermon on YouTube
              </a>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};
