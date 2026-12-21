import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { SERVICE_CATEGORIES } from '../../data/mockGallery';

export const GalleryPage = () => {
  const { galleryMoments, showToast } = useApp();

  const [selectedCategory, setSelectedCategory] = useState('All Moments');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItem, setActiveItem] = useState(null); // Lightbox item

  // Filter moments
  const filteredMoments = useMemo(() => {
    return galleryMoments.filter(item => {
      // Category filter
      if (selectedCategory === 'Photos') {
        if (item.mediaType !== 'image') return false;
      } else if (selectedCategory === 'Short Videos') {
        if (item.mediaType !== 'video') return false;
      } else if (selectedCategory !== 'All Moments') {
        if (item.category !== selectedCategory && item.serviceType !== selectedCategory) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = item.title?.toLowerCase().includes(query);
        const matchCaption = item.caption?.toLowerCase().includes(query);
        const matchType = item.serviceType?.toLowerCase().includes(query);
        const matchCategory = item.category?.toLowerCase().includes(query);
        return matchTitle || matchCaption || matchType || matchCategory;
      }

      return true;
    });
  }, [galleryMoments, selectedCategory, searchQuery]);

  // Counts
  const totalPhotos = galleryMoments.filter(m => m.mediaType === 'image').length;
  const totalVideos = galleryMoments.filter(m => m.mediaType === 'video').length;

  // Next / Prev Navigation in Lightbox
  const currentIndex = activeItem ? filteredMoments.findIndex(m => m.id === activeItem.id) : -1;
  const handlePrev = (e) => {
    e?.stopPropagation();
    if (currentIndex > 0) {
      setActiveItem(filteredMoments[currentIndex - 1]);
    } else {
      setActiveItem(filteredMoments[filteredMoments.length - 1]);
    }
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    if (currentIndex < filteredMoments.length - 1) {
      setActiveItem(filteredMoments[currentIndex + 1]);
    } else {
      setActiveItem(filteredMoments[0]);
    }
  };

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (!activeItem) return;
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'Escape') setActiveItem(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeItem, currentIndex, filteredMoments]);

  const handleShare = (item) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Gallery moment link copied to clipboard!');
    } else {
      showToast('Sharing moment...');
    }
  };

  const handleDownload = (item) => {
    const link = document.createElement('a');
    link.href = item.mediaUrl;
    link.download = `kfm_${item.mediaType}_${item.id}.${item.mediaType === 'video' ? 'mp4' : 'jpeg'}`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Downloading service ${item.mediaType}...`, 'info');
  };

  return (
    <div className="space-y-12 pb-20 bg-slate-50 min-h-screen font-sans">
      
      {/* 1. HERO HEADER */}
      <section className="relative bg-gradient-to-br from-kfm-navy via-blue-950 to-kfm-navy-mid text-white py-16 px-4 sm:px-6 lg:px-8 overflow-hidden border-b border-blue-900/50">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3F9AD6_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto text-center space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-600/30 border border-blue-400/40 text-sky-200 text-xs font-black uppercase tracking-wider shadow-sm">
            <span className="material-symbols-outlined text-sm text-sky-300">photo_library</span>
            Ministry Gallery & Capturing Moments
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
            Capturing God’s Glory in Our Midst
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto font-medium leading-relaxed">
            Experience the moves of the Holy Spirit, vibrant worship atmospheres, altar breakthroughs, and community outreaches. Photos and capturing moment videos captured every service day.
          </p>

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-3 text-xs font-bold text-slate-200">
            <div className="flex items-center gap-1.5 bg-white/10 px-4 py-2 rounded-full border border-white/15 backdrop-blur-sm">
              <span className="material-symbols-outlined text-sky-300 text-base">photo_camera</span>
              <span>{totalPhotos} Service Photos</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-4 py-2 rounded-full border border-white/15 backdrop-blur-sm">
              <span className="material-symbols-outlined text-red-400 text-base">videocam</span>
              <span>{totalVideos} Capturing Videos</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-4 py-2 rounded-full border border-white/15 backdrop-blur-sm">
              <span className="material-symbols-outlined text-emerald-300 text-base">schedule</span>
              <span>Updated Every Service Day</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. RECENT SERVICE STORIES / MOMENTS HIGHLIGHT BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-700 text-lg">auto_awesome</span>
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Service Story Highlights
              </h3>
            </div>
            <span className="text-[11px] font-bold text-slate-400">
              Click to view live capture
            </span>
          </div>

          {/* Horizontal reel */}
          <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none pt-1">
            {galleryMoments.slice(0, 8).map((moment) => (
              <button
                key={`story-${moment.id}`}
                onClick={() => setActiveItem(moment)}
                className="flex flex-col items-center gap-1.5 flex-shrink-0 group focus:outline-none"
              >
                <div className={`relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl p-0.5 transition-transform group-hover:scale-105 shadow-sm ${
                  moment.mediaType === 'video'
                    ? 'bg-gradient-to-tr from-red-600 via-red-500 to-blue-600'
                    : 'bg-gradient-to-tr from-blue-700 via-sky-400 to-blue-500'
                }`}>
                  <div className="w-full h-full rounded-[14px] overflow-hidden bg-slate-900 relative">
                    <img
                      src={moment.thumbnailUrl || moment.mediaUrl}
                      alt={moment.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    {moment.mediaType === 'video' && (
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-base drop-shadow">play_arrow</span>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] font-bold text-slate-700 max-w-[72px] truncate text-center group-hover:text-blue-700">
                  {moment.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FILTER TABS & SEARCH BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {SERVICE_CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex-shrink-0 flex items-center gap-1.5 ${
                  selectedCategory === cat
                    ? 'bg-blue-700 text-white shadow-md'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat === 'Photos' && <span className="material-symbols-outlined text-sm">photo_camera</span>}
                {cat === 'Short Videos' && <span className="material-symbols-outlined text-sm">videocam</span>}
                {cat === 'All Moments' && <span className="material-symbols-outlined text-sm">grid_view</span>}
                <span>{cat}</span>
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative min-w-[260px]">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search service, topic, date..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-700 shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4. GALLERY GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {filteredMoments.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-3 max-w-md mx-auto shadow-sm">
            <span className="material-symbols-outlined text-4xl text-slate-300">photo_library</span>
            <h3 className="font-bold text-slate-900 text-sm">No Moments Found</h3>
            <p className="text-xs text-slate-500">
              No captures matched your search or category filter. Try selecting "All Moments".
            </p>
            <button
              onClick={() => { setSelectedCategory('All Moments'); setSearchQuery(''); }}
              className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMoments.map(moment => {
              const isVideo = moment.mediaType === 'video';

              return (
                <div
                  key={moment.id}
                  onClick={() => setActiveItem(moment)}
                  className="group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer transform hover:-translate-y-1"
                >
                  {/* Media Container */}
                  <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
                    <img
                      src={moment.thumbnailUrl || moment.mediaUrl}
                      alt={moment.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30 group-hover:from-black/80 transition-colors" />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md ${
                        isVideo
                          ? 'bg-red-600 text-white'
                          : 'bg-blue-700 text-white'
                      }`}>
                        <span className="material-symbols-outlined text-xs">
                          {isVideo ? 'videocam' : 'photo_camera'}
                        </span>
                        {isVideo ? 'Short Video' : 'Photo'}
                      </span>

                      <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold border border-white/20">
                        {moment.serviceDate}
                      </span>
                    </div>

                    {/* Center Action (Play trigger for video / Zoom for photo) */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      {isVideo ? (
                        <div className="w-13 h-13 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-xl group-hover:scale-115 transition-transform backdrop-blur-sm border border-white/30">
                          <span className="material-symbols-outlined text-2xl ml-0.5">play_arrow</span>
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity border border-white/30">
                          <span className="material-symbols-outlined text-lg">zoom_in</span>
                        </div>
                      )}
                    </div>

                    {/* Bottom Category on Image */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-[11px] font-semibold">
                      <span className="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/20 text-[10px] font-bold">
                        {moment.category}
                      </span>
                      {isVideo && moment.duration && (
                        <span className="font-mono text-[10px] bg-black/60 px-2 py-0.5 rounded font-bold">
                          ⏱ {moment.duration}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Information Body */}
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-black text-sm text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-1">
                        {moment.title}
                      </h4>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed font-medium">
                        {moment.caption}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-slate-500">
                      <span className="truncate max-w-[150px] text-blue-700 font-extrabold">
                        {moment.serviceType}
                      </span>
                      <span className="flex items-center gap-1 text-slate-400 group-hover:text-blue-700 font-bold transition-colors">
                        View {isVideo ? 'Video' : 'Full'} →
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. LIGHTBOX / THEATER MODAL */}
      <Modal
        isOpen={!!activeItem}
        onClose={() => setActiveItem(null)}
        title={activeItem ? activeItem.title : ''}
        maxWidth="max-w-4xl"
      >
        {activeItem && (
          <div className="space-y-4">
            
            {/* Visual Screen Container */}
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-video sm:aspect-[16/9] flex items-center justify-center shadow-2xl">
              
              {activeItem.mediaType === 'video' ? (
                <video
                  key={activeItem.id}
                  src={activeItem.mediaUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                >
                  Your browser does not support HTML5 video streaming.
                </video>
              ) : (
                <img
                  src={activeItem.mediaUrl}
                  alt={activeItem.title}
                  className="w-full h-full object-contain"
                />
              )}

              {/* Prev Button */}
              <button
                onClick={handlePrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md transition-all border border-white/20 shadow-xl z-20"
                aria-label="Previous moment"
              >
                <span className="material-symbols-outlined text-xl">chevron_left</span>
              </button>

              {/* Next Button */}
              <button
                onClick={handleNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md transition-all border border-white/20 shadow-xl z-20"
                aria-label="Next moment"
              >
                <span className="material-symbols-outlined text-xl">chevron_right</span>
              </button>
            </div>

            {/* Metadata & Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Badge variant={activeItem.mediaType === 'video' ? 'accent' : 'primary'}>
                    {activeItem.mediaType === 'video' ? 'VIDEO CAPTURE' : 'PHOTO CAPTURE'}
                  </Badge>
                  <span className="text-xs font-bold text-slate-700">
                    {activeItem.serviceType}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-semibold text-slate-500">
                    Service Date: {activeItem.serviceDate}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleShare(activeItem)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">share</span>
                    Share
                  </button>
                  <button
                    onClick={() => handleDownload(activeItem)}
                    className="px-3 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">download</span>
                    Download {activeItem.mediaType === 'video' ? 'Video' : 'Photo'}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="font-black text-base text-slate-900">{activeItem.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {activeItem.caption}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                <span>Captured by: {activeItem.uploadedBy || 'Media & Tech Department'}</span>
                <span>Item {currentIndex + 1} of {filteredMoments.length}</span>
              </div>
            </div>

          </div>
        )}
      </Modal>

      {/* 6. CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-kfm-navy via-blue-950 to-blue-900 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 border border-blue-800/50">
          <div className="space-y-2 text-center md:text-left">
            <span className="px-3 py-1 rounded-full bg-blue-500/20 text-sky-300 text-xs font-black uppercase tracking-wider border border-sky-400/30">
              SHARE YOUR SERVICE MOMENTS
            </span>
            <h2 className="text-xl sm:text-2xl font-black">Were You Blessed by Today's Gathering?</h2>
            <p className="text-xs text-slate-300 max-w-xl font-medium leading-relaxed">
              If you have short video clips or high quality pictures capturing the move of God during service, submit them to our Media & Tech desk for feature in the official gallery.
            </p>
          </div>
          <Link
            to="/contact"
            className="px-6 py-3 rounded-full bg-blue-700 hover:bg-blue-600 text-white font-black text-xs shadow-lg transition-transform active:scale-95 flex items-center gap-2 flex-shrink-0"
          >
            <span className="material-symbols-outlined text-base">mail</span>
            Contact Media Desk
          </Link>
        </div>
      </section>

    </div>
  );
};
