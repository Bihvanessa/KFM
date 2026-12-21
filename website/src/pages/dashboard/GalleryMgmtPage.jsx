import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { StatCard } from '../../components/dashboard/StatCard';
import {
  SERVICE_CATEGORIES,
  SERVICE_TYPES,
  PRESET_LIBRARY_ASSETS,
  getMomentAgeDays,
  isMomentExpired
} from '../../data/mockGallery';

export const GalleryMgmtPage = () => {
  const {
    galleryMoments,
    galleryRetentionSettings,
    addGalleryMoment,
    deleteGalleryMoment,
    bulkDeleteGalleryMoments,
    togglePermanentPreserve,
    purgeExpiredMoments,
    updateRetentionSettings,
    currentRole,
    currentUser,
    ROLES,
    showToast
  } = useApp();

  const isSecretary = currentRole === ROLES.SECRETARY;
  const isSeniorPastor = currentRole === ROLES.SENIOR_PASTOR;

  // Strict RBAC: Secretaries do not oversee media gallery captures
  if (isSecretary) {
    return (
      <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center max-w-xl mx-auto space-y-4 shadow-sm">
        <div className="w-16 h-16 bg-red-100 text-red-700 rounded-full flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-3xl">lock</span>
        </div>
        <h2 className="text-xl font-black text-slate-900">Access Restricted</h2>
        <p className="text-xs text-slate-600 font-medium leading-relaxed">
          The Secretariat Department manages Financial Records, Tithes, and Stewardship. Service media captures and gallery management are maintained by the <strong>Media & Tech Department</strong>.
        </p>
        <Link
          to="/dashboard/donations"
          className="inline-block px-6 py-2.5 rounded-full bg-blue-700 text-white font-bold text-xs hover:bg-blue-800 shadow"
        >
          Go to Financial Ledger
        </Link>
      </div>
    );
  }

  // Local state
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'photos', 'videos', 'expired', 'permanent'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [isPurgeModalOpen, setIsPurgeModalOpen] = useState(false);

  // Upload Form State
  const [form, setForm] = useState({
    title: '',
    serviceDate: new Date().toISOString().substring(0, 10),
    serviceType: 'Sunday Celebration Service',
    category: 'Worship & Altar',
    mediaType: 'image', // 'image' | 'video'
    mediaSourceType: 'preset', // 'preset' | 'upload' | 'url'
    presetIndex: 0,
    mediaUrl: PRESET_LIBRARY_ASSETS[0].url,
    thumbnailUrl: PRESET_LIBRARY_ASSETS[0].url,
    duration: '0:35',
    caption: '',
    isPermanent: false
  });

  // Calculate stats
  const totalMoments = galleryMoments.length;
  const totalPhotos = galleryMoments.filter(m => m.mediaType === 'image').length;
  const totalVideos = galleryMoments.filter(m => m.mediaType === 'video').length;
  const expiredMoments = galleryMoments.filter(m => isMomentExpired(m, galleryRetentionSettings.retentionDays));
  const permanentMoments = galleryMoments.filter(m => m.isPermanent).length;

  // Filter list
  const filteredList = useMemo(() => {
    return galleryMoments.filter(item => {
      // Tab filter
      if (activeTab === 'photos' && item.mediaType !== 'image') return false;
      if (activeTab === 'videos' && item.mediaType !== 'video') return false;
      if (activeTab === 'expired' && !isMomentExpired(item, galleryRetentionSettings.retentionDays)) return false;
      if (activeTab === 'permanent' && !item.isPermanent) return false;

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title?.toLowerCase().includes(q);
        const matchCaption = item.caption?.toLowerCase().includes(q);
        const matchService = item.serviceType?.toLowerCase().includes(q);
        const matchDate = item.serviceDate?.includes(q);
        return matchTitle || matchCaption || matchService || matchDate;
      }

      return true;
    });
  }, [galleryMoments, activeTab, searchQuery, galleryRetentionSettings.retentionDays]);

  // Form handlers
  const handleSourceTypeChange = (sourceType) => {
    setForm(prev => {
      if (sourceType === 'preset') {
        const asset = PRESET_LIBRARY_ASSETS[prev.presetIndex] || PRESET_LIBRARY_ASSETS[0];
        return {
          ...prev,
          mediaSourceType: 'preset',
          mediaUrl: asset.url,
          thumbnailUrl: asset.type === 'video' ? PRESET_LIBRARY_ASSETS[1].url : asset.url,
          mediaType: asset.type
        };
      }
      return { ...prev, mediaSourceType: sourceType };
    });
  };

  const handlePresetSelect = (idx) => {
    const asset = PRESET_LIBRARY_ASSETS[idx];
    setForm(prev => ({
      ...prev,
      presetIndex: idx,
      mediaUrl: asset.url,
      thumbnailUrl: asset.type === 'video' ? PRESET_LIBRARY_ASSETS[1].url : asset.url,
      mediaType: asset.type
    }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideoFile = file.type.startsWith('video');
    const objectUrl = URL.createObjectURL(file);

    setForm(prev => ({
      ...prev,
      mediaType: isVideoFile ? 'video' : 'image',
      mediaUrl: objectUrl,
      thumbnailUrl: isVideoFile ? PRESET_LIBRARY_ASSETS[0].url : objectUrl
    }));

    showToast(`Selected file: ${file.name} (${isVideoFile ? 'Video' : 'Photo'})`);
  };

  const handleSaveMoment = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Please provide a title for the service capture.', 'error');
      return;
    }

    addGalleryMoment({
      title: form.title,
      serviceDate: form.serviceDate,
      serviceType: form.serviceType,
      category: form.category,
      mediaType: form.mediaType,
      mediaUrl: form.mediaUrl,
      thumbnailUrl: form.thumbnailUrl || form.mediaUrl,
      duration: form.mediaType === 'video' ? form.duration : undefined,
      caption: form.caption || 'Captured during church service at KFM Cathedral.',
      isPermanent: form.isPermanent
    });

    setIsAddModalOpen(false);
    // Reset
    setForm({
      title: '',
      serviceDate: new Date().toISOString().substring(0, 10),
      serviceType: 'Sunday Celebration Service',
      category: 'Worship & Altar',
      mediaType: 'image',
      mediaSourceType: 'preset',
      presetIndex: 0,
      mediaUrl: PRESET_LIBRARY_ASSETS[0].url,
      thumbnailUrl: PRESET_LIBRARY_ASSETS[0].url,
      duration: '0:35',
      caption: '',
      isPermanent: false
    });
  };

  // Selection handlers
  const handleSelectAll = () => {
    if (selectedIds.length === filteredList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredList.map(m => m.id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to permanently delete ${selectedIds.length} selected moment(s)?`)) {
      bulkDeleteGalleryMoments(selectedIds);
      setSelectedIds([]);
    }
  };

  const handleExecuteAutoPurge = () => {
    const purged = purgeExpiredMoments(galleryRetentionSettings.retentionDays);
    setIsPurgeModalOpen(false);
  };

  return (
    <div className="space-y-8 font-sans">
      
      {/* 1. TOP HEADER & WORKFLOW BAR */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900">
              Service Media & Capturing Moments
            </h1>
            <Badge variant="primary">MEDIA DASHBOARD</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manually upload service photos and short capturing moment videos every service day. Automated & manual purge of older captures.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick link to public gallery */}
          <Link
            to="/gallery"
            target="_blank"
            className="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors border border-slate-200"
          >
            <span className="material-symbols-outlined text-sm text-blue-700">visibility</span>
            View Public Gallery
          </Link>

          {/* Add Moment Button */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-xs shadow-md flex items-center gap-1.5 touch-target active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-base">add_photo_alternate</span>
            Add Service Capture
          </button>
        </div>
      </div>

      {/* 2. STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Total Service Captures"
          value={totalMoments}
          icon="photo_library"
          change={`${totalPhotos} Photos • ${totalVideos} Videos`}
          changeType="positive"
          subtitle="Media Library Size"
          accent="indigo"
          progress={90}
        />
        <StatCard
          title="Short Video Captures"
          value={totalVideos}
          icon="videocam"
          change="Breakthrough Moments"
          changeType="positive"
          subtitle="Service Video Snips"
          accent="blue"
          progress={75}
        />
        <StatCard
          title="Retention Policy"
          value={`${galleryRetentionSettings.retentionDays} Days`}
          icon="history"
          change="Auto-Delete Enabled"
          changeType="positive"
          subtitle="Standard Service Window"
          accent="emerald"
          progress={65}
        />
        <StatCard
          title="Older / Expired Captures"
          value={expiredMoments.length}
          icon="auto_delete"
          change={expiredMoments.length > 0 ? 'Pending Purge' : 'Up to Date'}
          changeType={expiredMoments.length > 0 ? 'warning' : 'positive'}
          subtitle={`Exceeds ${galleryRetentionSettings.retentionDays} days limit`}
          accent="amber"
          progress={expiredMoments.length > 0 ? 35 : 100}
        />
      </div>

      {/* 3. AUTOMATED RETENTION & AUTO-PURGE CONTROLLER BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-slate-800 rounded-3xl p-6 text-white shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs font-black text-sky-300 uppercase tracking-wider">
              AUTOMATED SERVICE RETENTION ENGINE
            </span>
          </div>
          <h3 className="text-lg font-black text-white">
            Daily Service Media Expiry & Auto-Purge Management
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            Service captures older than <strong>{galleryRetentionSettings.retentionDays} days</strong> can be automatically purged to save storage, while moments marked as <em>Permanent Archive</em> are safeguarded indefinitely.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Retention Duration Selector */}
          <div className="bg-black/40 border border-white/20 rounded-2xl px-3 py-1.5 flex items-center gap-2">
            <span className="text-[11px] text-slate-300 font-bold">Policy:</span>
            <select
              value={galleryRetentionSettings.retentionDays}
              onChange={e => updateRetentionSettings({ retentionDays: Number(e.target.value) })}
              className="bg-transparent text-white font-black text-xs outline-none cursor-pointer"
            >
              <option value={14} className="bg-slate-900">14 Days Window</option>
              <option value={30} className="bg-slate-900">30 Days Window (Standard)</option>
              <option value={60} className="bg-slate-900">60 Days Window</option>
              <option value={90} className="bg-slate-900">90 Days Quarter</option>
            </select>
          </div>

          {/* Auto Purge Button */}
          <button
            onClick={() => setIsPurgeModalOpen(true)}
            disabled={expiredMoments.length === 0}
            className={`px-4 py-2.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all shadow ${
              expiredMoments.length > 0
                ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse'
                : 'bg-white/10 text-slate-400 cursor-not-allowed border border-white/10'
            }`}
          >
            <span className="material-symbols-outlined text-base">auto_delete</span>
            Run Auto-Purge ({expiredMoments.length} Expired)
          </button>
        </div>
      </div>

      {/* 4. MANAGEMENT CONTROLS & FILTER TABS */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                activeTab === 'all'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              All Moments ({totalMoments})
            </button>
            <button
              onClick={() => setActiveTab('photos')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                activeTab === 'photos'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              Photos ({totalPhotos})
            </button>
            <button
              onClick={() => setActiveTab('videos')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                activeTab === 'videos'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              Short Videos ({totalVideos})
            </button>
            <button
              onClick={() => setActiveTab('expired')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                activeTab === 'expired'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white text-amber-700 hover:bg-amber-50 border border-amber-200'
              }`}
            >
              Older / Expired ({expiredMoments.length})
            </button>
            <button
              onClick={() => setActiveTab('permanent')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                activeTab === 'permanent'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-white text-emerald-700 hover:bg-emerald-50 border border-emerald-200'
              }`}
            >
              Permanent ({permanentMoments})
            </button>
          </div>

          {/* Search Box */}
          <div className="relative min-w-[240px]">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search captures by title, date..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>
        </div>

        {/* Bulk Action Bar (When items selected) */}
        {selectedIds.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 flex items-center justify-between animate-fadeIn">
            <span className="text-xs font-bold text-blue-900">
              {selectedIds.length} capture(s) selected
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedIds([])}
                className="px-3 py-1 rounded-xl bg-white text-slate-700 text-xs font-bold hover:bg-slate-100 border border-slate-200"
              >
                Clear Selection
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-3.5 py-1 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold flex items-center gap-1 shadow-sm"
              >
                <span className="material-symbols-outlined text-sm">delete</span>
                Delete Selected
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. MEDIA GRID / TABLE */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        
        {/* Table Controls Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedIds.length > 0 && selectedIds.length === filteredList.length}
              onChange={handleSelectAll}
              className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
            />
            <span>Select All Visible ({filteredList.length})</span>
          </label>

          <span className="text-[11px] font-semibold text-slate-400">
            Showing {filteredList.length} of {totalMoments} items
          </span>
        </div>

        {filteredList.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <span className="material-symbols-outlined text-4xl text-slate-300">photo_library</span>
            <p className="text-xs font-bold text-slate-700">No media moments in this view</p>
            <p className="text-[11px] text-slate-400">Try changing your filters or add a new service capture.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredList.map(moment => {
              const isVideo = moment.mediaType === 'video';
              const ageDays = getMomentAgeDays(moment.serviceDate);
              const isExpired = isMomentExpired(moment, galleryRetentionSettings.retentionDays);
              const isSelected = selectedIds.includes(moment.id);

              return (
                <div
                  key={moment.id}
                  className={`p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
                    isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50/80'
                  }`}
                >
                  {/* Left: Checkbox + Media Thumbnail + Title Info */}
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectOne(moment.id)}
                      className="mt-3 w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
                    />

                    {/* Thumbnail */}
                    <div
                      onClick={() => setPreviewItem(moment)}
                      className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-900 overflow-hidden flex-shrink-0 cursor-pointer group shadow-sm border border-slate-200"
                    >
                      <img
                        src={moment.thumbnailUrl || moment.mediaUrl}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 flex items-center justify-center transition-colors">
                        <span className="material-symbols-outlined text-white text-lg">
                          {isVideo ? 'play_arrow' : 'zoom_in'}
                        </span>
                      </div>
                      <span className={`absolute bottom-1 left-1 px-1.5 py-0.2 rounded text-[8px] font-black uppercase text-white ${
                        isVideo ? 'bg-red-600' : 'bg-blue-700'
                      }`}>
                        {isVideo ? 'Video' : 'Photo'}
                      </span>
                    </div>

                    {/* Meta Details */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">
                          {moment.title}
                        </h4>
                        {moment.isPermanent ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase flex items-center gap-0.5">
                            <span className="material-symbols-outlined text-[11px]">lock</span>
                            Permanent
                          </span>
                        ) : isExpired ? (
                          <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-black uppercase">
                            ⚠️ Expired ({ageDays}d old)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                            {ageDays}d old
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-500 font-medium line-clamp-1">
                        {moment.caption}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400 font-semibold pt-0.5">
                        <span className="text-blue-700 font-bold">{moment.serviceType}</span>
                        <span>•</span>
                        <span>Service Date: <strong className="text-slate-600">{moment.serviceDate}</strong></span>
                        {isVideo && moment.duration && (
                          <>
                            <span>•</span>
                            <span className="font-mono">⏱ {moment.duration}</span>
                          </>
                        )}
                        <span>•</span>
                        <span>By {moment.uploadedBy || 'Media Team'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 self-end md:self-center flex-shrink-0">
                    <button
                      onClick={() => setPreviewItem(moment)}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                      title="Preview Capture"
                    >
                      <span className="material-symbols-outlined text-base">visibility</span>
                    </button>

                    <button
                      onClick={() => togglePermanentPreserve(moment.id)}
                      className={`p-2 rounded-xl text-xs font-bold transition-colors ${
                        moment.isPermanent
                          ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                      title={moment.isPermanent ? 'Remove Permanent Protection' : 'Mark as Permanent Archive'}
                    >
                      <span className="material-symbols-outlined text-base">
                        {moment.isPermanent ? 'lock' : 'lock_open'}
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        if (window.confirm(`Delete "${moment.title}"?`)) {
                          deleteGalleryMoment(moment.id);
                        }
                      }}
                      className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors"
                      title="Delete Capture"
                    >
                      <span className="material-symbols-outlined text-base">delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 6. UPLOAD / ADD SERVICE CAPTURE MODAL */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Record New Service Media Capture"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveMoment} className="space-y-4 text-xs font-semibold">
          
          {/* Highlight / Capture Title */}
          <div>
            <label className="block text-slate-800 mb-1">Capture Highlight Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="e.g. Sunday Miracle & Worship Celebration - High Praise"
            />
          </div>

          {/* Service Date & Service Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-800 mb-1">Service Day Date *</label>
              <input
                type="date"
                required
                value={form.serviceDate}
                onChange={e => setForm({ ...form, serviceDate: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
            <div>
              <label className="block text-slate-800 mb-1">Service Gathering Type</label>
              <select
                value={form.serviceType}
                onChange={e => setForm({ ...form, serviceType: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
              >
                {SERVICE_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Category & Media Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-800 mb-1">Ministry Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="Worship & Altar">Worship & Altar</option>
                <option value="Capturing Moments">Capturing Moments</option>
                <option value="Study of the Word">Study of the Word</option>
                <option value="Prayer Altar">Prayer Altar</option>
                <option value="Charity & Outreaches">Charity & Outreaches</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-800 mb-1">Media Type</label>
              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, mediaType: 'image' })}
                  className={`py-2 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
                    form.mediaType === 'image'
                      ? 'bg-blue-700 text-white shadow'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">photo_camera</span>
                  Photo
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, mediaType: 'video' })}
                  className={`py-2 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
                    form.mediaType === 'video'
                      ? 'bg-red-600 text-white shadow'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">videocam</span>
                  Short Video
                </button>
              </div>
            </div>
          </div>

          {/* Media Source Chooser */}
          <div className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <label className="block text-slate-800 font-bold">Media File / Asset Source</label>
            
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleSourceTypeChange('preset')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  form.mediaSourceType === 'preset'
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                Use Labeled 'Im' Service Assets
              </button>
              <button
                type="button"
                onClick={() => handleSourceTypeChange('upload')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  form.mediaSourceType === 'upload'
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                Upload File from Device
              </button>
            </div>

            {form.mediaSourceType === 'preset' && (
              <div className="pt-2 space-y-2">
                <p className="text-[11px] text-slate-500">
                  Select from labeled church service assets (Im1 - Im7, or Short Capture Video):
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PRESET_LIBRARY_ASSETS.map((asset, idx) => (
                    <button
                      key={asset.name}
                      type="button"
                      onClick={() => handlePresetSelect(idx)}
                      className={`p-2 rounded-xl text-left border transition-all flex flex-col gap-1 ${
                        form.presetIndex === idx
                          ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-500'
                          : 'border-slate-200 bg-white hover:bg-slate-100'
                      }`}
                    >
                      <div className="aspect-video rounded-lg overflow-hidden bg-slate-900 relative">
                        <img src={asset.url} alt="" className="w-full h-full object-cover" />
                        <span className={`absolute bottom-1 right-1 px-1 rounded text-[8px] font-black text-white ${
                          asset.type === 'video' ? 'bg-red-600' : 'bg-blue-700'
                        }`}>
                          {asset.type}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-800 truncate">
                        {asset.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {form.mediaSourceType === 'upload' && (
              <div className="pt-2 space-y-2">
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-700 file:text-white hover:file:bg-blue-800 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400">
                  Select image (.jpeg, .png) or short capturing video (.mp4) from your service camera/phone.
                </p>
              </div>
            )}
          </div>

          {/* If video: Duration */}
          {form.mediaType === 'video' && (
            <div>
              <label className="block text-slate-800 mb-1">Video Duration</label>
              <input
                type="text"
                value={form.duration}
                onChange={e => setForm({ ...form, duration: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-red-600"
                placeholder="e.g. 0:42"
              />
            </div>
          )}

          {/* Caption */}
          <div>
            <label className="block text-slate-800 mb-1">Caption / Spiritual Moment Description</label>
            <textarea
              rows="3"
              value={form.caption}
              onChange={e => setForm({ ...form, caption: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="Describe what the Holy Spirit did or the significance of this service moment..."
            ></textarea>
          </div>

          {/* Retention Options */}
          <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 space-y-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPermanent}
                onChange={e => setForm({ ...form, isPermanent: e.target.checked })}
                className="w-4 h-4 rounded text-emerald-600 border-amber-300 focus:ring-emerald-500 cursor-pointer"
              />
              <span className="text-xs font-bold text-amber-950">
                Mark as Permanent Milestone (Protect from Auto-Purge)
              </span>
            </label>
            <p className="text-[10px] text-amber-800 ml-6">
              If unchecked, this service capture will follow the standard {galleryRetentionSettings.retentionDays}-day retention policy and can be purged when older.
            </p>
          </div>

          {/* Modal Actions */}
          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="w-1/2 py-2.5 rounded-xl bg-slate-100 text-slate-800 font-bold text-sm hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 py-2.5 rounded-xl bg-blue-700 text-white font-bold text-sm hover:bg-blue-800 shadow"
            >
              Save Service Capture
            </button>
          </div>
        </form>
      </Modal>

      {/* 7. PREVIEW MODAL */}
      <Modal
        isOpen={!!previewItem}
        onClose={() => setPreviewItem(null)}
        title={previewItem ? previewItem.title : ''}
        maxWidth="max-w-3xl"
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-video flex items-center justify-center">
              {previewItem.mediaType === 'video' ? (
                <video
                  src={previewItem.mediaUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                >
                  Video playback not supported
                </video>
              ) : (
                <img
                  src={previewItem.mediaUrl}
                  alt={previewItem.title}
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant={previewItem.mediaType === 'video' ? 'accent' : 'primary'}>
                  {previewItem.mediaType.toUpperCase()}
                </Badge>
                <span className="text-xs font-bold text-slate-700">{previewItem.serviceType}</span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-slate-500">{previewItem.serviceDate}</span>
              </div>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                {previewItem.caption}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* 8. CONFIRM AUTO-PURGE MODAL */}
      <Modal
        isOpen={isPurgeModalOpen}
        onClose={() => setIsPurgeModalOpen(false)}
        title="Execute Automated Media Retention Purge"
      >
        <div className="space-y-4 text-xs">
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl space-y-2">
            <div className="flex items-center gap-2 text-red-800 font-black">
              <span className="material-symbols-outlined text-xl">warning</span>
              <span>{expiredMoments.length} Service Moment(s) Exceed {galleryRetentionSettings.retentionDays} Days</span>
            </div>
            <p className="text-slate-600 leading-relaxed font-medium">
              You are about to run the automated cleanup routine. Moments older than {galleryRetentionSettings.retentionDays} days (excluding those marked Permanent) will be permanently deleted from the active gallery.
            </p>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            <p className="font-bold text-slate-700">Moments to be purged:</p>
            {expiredMoments.map(m => (
              <div key={m.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{m.title}</p>
                  <p className="text-[10px] text-slate-500">Service Date: {m.serviceDate} ({getMomentAgeDays(m.serviceDate)} days old)</p>
                </div>
                <span className="text-xs text-red-600 font-black">Delete</span>
              </div>
            ))}
          </div>

          <div className="pt-2 flex gap-3">
            <button
              onClick={() => setIsPurgeModalOpen(false)}
              className="w-1/2 py-2.5 rounded-xl bg-slate-100 text-slate-800 font-bold text-sm hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              onClick={handleExecuteAutoPurge}
              className="w-1/2 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-sm shadow"
            >
              Confirm & Purge Now
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
};
