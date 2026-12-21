import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DataTable } from '../../components/dashboard/DataTable';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { Link } from 'react-router-dom';

export const SermonsMgmtPage = () => {
  const {
    sermons,
    addSermon,
    updateSermon,
    deleteSermon,
    toggleSermonStatus,
    shortVideos,
    addShortVideo,
    deleteShortVideo,
    currentRole,
    ROLES
  } = useApp();

  const isSeniorPastor = currentRole === ROLES.SENIOR_PASTOR;
  const isSecretary = currentRole === ROLES.SECRETARY;

  // Strict RBAC: Secretaries do not have anything to do with sermons
  if (isSecretary) {
    return (
      <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center max-w-xl mx-auto space-y-4 shadow-sm">
        <div className="w-16 h-16 bg-red-100 text-red-700 rounded-full flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-3xl">lock</span>
        </div>
        <h2 className="text-xl font-black text-slate-900">Access Restricted</h2>
        <p className="text-xs text-slate-600 font-medium leading-relaxed">
          The Secretariat Department oversees Financial Records, Tithes, and Treasury Stewardship. Sermons and media production are managed exclusively by the <strong>Media & Tech Department</strong>.
        </p>
        <Link
          to="/dashboard/donations"
          className="inline-block px-6 py-2.5 rounded-full bg-blue-700 text-white font-bold text-xs hover:bg-blue-800 shadow"
        >
          Go to Financial Secretary Ledger
        </Link>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState('audio'); // 'audio' or 'clips'

  // Audio Sermon Form
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingSermon, setEditingSermon] = useState(null);

  const [form, setForm] = useState({
    title: '',
    speaker: 'Prophet Joseph Munary',
    date: new Date().toISOString().substring(0, 10),
    series: 'Kingdom Destiny',
    category: 'Study of the Word',
    scripture: '',
    description: '',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '45 mins',
    status: 'published',
    thumbnail: 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=800&q=80'
  });

  // Short Video Clip Form
  const [isClipModalOpen, setIsClipModalOpen] = useState(false);
  const [clipForm, setClipForm] = useState({
    title: '',
    speaker: 'Prophet Joseph Munary',
    duration: '1:45 min',
    topic: 'Prayer & Intercession',
    excerpt: '',
    youtubeFullUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    thumbnail: 'https://images.unsplash.com/photo-1445445290350-18a3b86e0b5b?auto=format&fit=crop&w=600&q=80'
  });

  const handleSaveSermon = (e) => {
    e.preventDefault();
    if (editingSermon) {
      updateSermon(editingSermon.id, form);
      setEditingSermon(null);
    } else {
      addSermon(form);
      setIsAddModalOpen(false);
    }
    setForm({
      title: '',
      speaker: 'Prophet Joseph Munary',
      date: new Date().toISOString().substring(0, 10),
      series: 'Kingdom Destiny',
      category: 'Study of the Word',
      scripture: '',
      description: '',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      duration: '45 mins',
      status: 'published',
      thumbnail: 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=800&q=80'
    });
  };

  const handleSaveClip = (e) => {
    e.preventDefault();
    addShortVideo(clipForm);
    setIsClipModalOpen(false);
    setClipForm({
      title: '',
      speaker: 'Prophet Joseph Munary',
      duration: '1:45 min',
      topic: 'Prayer & Intercession',
      excerpt: '',
      youtubeFullUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnail: 'https://images.unsplash.com/photo-1445445290350-18a3b86e0b5b?auto=format&fit=crop&w=600&q=80'
    });
  };

  const openEdit = (sermon) => {
    setEditingSermon(sermon);
    setForm(sermon);
  };

  const audioColumns = [
    {
      header: 'Sermon Title & Series',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <img src={row.thumbnail} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
          <div>
            <p className="font-bold text-slate-900 text-xs leading-tight">{row.title}</p>
            <span className="text-[10px] text-blue-700 font-semibold">{row.series} • {row.category || 'General'}</span>
          </div>
        </div>
      )
    },
    { header: 'Speaker', accessor: 'speaker' },
    { header: 'Preached Date', accessor: 'date' },
    { header: 'Scripture Focus', accessor: 'scripture' },
    {
      header: 'Status',
      cell: (row) => (
        <Badge variant={row.status === 'published' ? 'success' : 'warning'}>
          {row.status.toUpperCase()}
        </Badge>
      )
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          {isSeniorPastor ? (
            <button
              onClick={() => toggleSermonStatus(row.id)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                row.status === 'published'
                  ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                  : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
              }`}
            >
              {row.status === 'published' ? 'Unpublish' : 'Approve'}
            </button>
          ) : (
            <>
              <button
                onClick={() => openEdit(row)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
                title="Edit Sermon"
              >
                <span className="material-symbols-outlined text-sm">edit</span>
              </button>
              <button
                onClick={() => toggleSermonStatus(row.id)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
                title="Toggle Draft/Publish"
              >
                <span className="material-symbols-outlined text-sm">published_with_changes</span>
              </button>
              <button
                onClick={() => deleteSermon(row.id)}
                className="p-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-800"
                title="Delete Sermon"
              >
                <span className="material-symbols-outlined text-sm">delete</span>
              </button>
            </>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Media Production & Sermons</h1>
          <p className="text-xs text-slate-500">
            {isSeniorPastor ? 'Senior Pastor Doctrinal Review & Approval' : 'Media Team Audio Teachings & YouTube Short Clips'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'audio' ? (
            <button
              onClick={() => { setEditingSermon(null); setIsAddModalOpen(true); }}
              className="px-5 py-2.5 rounded-full bg-blue-700 text-white font-extrabold text-xs hover:bg-blue-800 shadow flex items-center gap-1.5 touch-target"
            >
              <span className="material-symbols-outlined text-base">upload</span>
              Upload Audio Sermon
            </button>
          ) : (
            <button
              onClick={() => setIsClipModalOpen(true)}
              className="px-5 py-2.5 rounded-full bg-red-600 text-white font-extrabold text-xs hover:bg-red-700 shadow flex items-center gap-1.5 touch-target"
            >
              <span className="material-symbols-outlined text-base">smart_display</span>
              Add YouTube Short Clip
            </button>
          )}
        </div>
      </div>

      {/* Tabs: Audio Sermons vs Short Video Clips */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('audio')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'audio'
              ? 'bg-blue-700 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Audio Sermons Library ({sermons.length})
        </button>
        <button
          onClick={() => setActiveTab('clips')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'clips'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Short Video Clips with YouTube Link ({shortVideos.length})
        </button>
      </div>

      {/* TAB 1: AUDIO SERMONS */}
      {activeTab === 'audio' && (
        <DataTable columns={audioColumns} data={sermons} emptyMessage="No sermons found" />
      )}

      {/* TAB 2: SHORT VIDEO CLIPS */}
      {activeTab === 'clips' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shortVideos.map(clip => (
              <div key={clip.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-start justify-between">
                  <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold text-[10px] uppercase">
                    {clip.topic}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 font-bold">⏱ {clip.duration}</span>
                </div>

                <h4 className="font-bold text-sm text-slate-900 leading-snug">{clip.title}</h4>
                <p className="text-xs text-blue-700 font-bold">{clip.speaker}</p>
                <p className="text-xs text-slate-600 line-clamp-2 italic">"{clip.excerpt}"</p>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <a
                    href={clip.youtubeFullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                    Full YouTube Link
                  </a>

                  {!isSeniorPastor && (
                    <button
                      onClick={() => deleteShortVideo(clip.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                      title="Delete Clip"
                    >
                      <span className="material-symbols-outlined text-base">delete</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* UPLOAD / EDIT AUDIO SERMON MODAL */}
      <Modal
        isOpen={isAddModalOpen || !!editingSermon}
        onClose={() => { setIsAddModalOpen(false); setEditingSermon(null); }}
        title={editingSermon ? 'Edit Audio Sermon' : 'Upload New Audio Sermon'}
      >
        <form onSubmit={handleSaveSermon} className="space-y-3.5 text-xs font-semibold">
          <div>
            <label className="block text-slate-800 mb-1">Sermon Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="e.g. The Power of Kingdom Prayer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-800 mb-1">Preacher / Speaker</label>
              <input
                type="text"
                required
                value={form.speaker}
                onChange={e => setForm({ ...form, speaker: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
            <div>
              <label className="block text-slate-800 mb-1">Preached Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-800 mb-1">The 4 Arms Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="Study of the Word">Study of the Word</option>
                <option value="Prayer & Intercession">Prayer & Intercession</option>
                <option value="Fasting & Consecration">Fasting & Consecration</option>
                <option value="Charity & Compassion">Charity & Compassion</option>
                <option value="Kingdom Destiny">Kingdom Destiny</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-800 mb-1">Scripture Reference</label>
              <input
                type="text"
                required
                value={form.scripture}
                onChange={e => setForm({ ...form, scripture: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                placeholder="Romans 10:9"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-800 mb-1">Message Synopsis & Notes</label>
            <textarea
              rows="3"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="Brief theological outline..."
            ></textarea>
          </div>

          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={() => { setIsAddModalOpen(false); setEditingSermon(null); }}
              className="w-1/2 py-2.5 rounded-xl bg-slate-100 text-slate-800 font-bold text-sm hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 py-2.5 rounded-xl bg-blue-700 text-white font-bold text-sm hover:bg-blue-800 shadow"
            >
              Save Audio Sermon
            </button>
          </div>
        </form>
      </Modal>

      {/* ADD SHORT VIDEO CLIP MODAL */}
      <Modal
        isOpen={isClipModalOpen}
        onClose={() => setIsClipModalOpen(false)}
        title="Add Short Video Clip (YouTube Linked)"
      >
        <form onSubmit={handleSaveClip} className="space-y-3.5 text-xs font-semibold">
          <div>
            <label className="block text-slate-800 mb-1">Clip Title</label>
            <input
              type="text"
              required
              value={clipForm.title}
              onChange={e => setClipForm({ ...clipForm, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-red-600"
              placeholder="e.g. The Power of Midnight Watch"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-800 mb-1">Speaker</label>
              <input
                type="text"
                required
                value={clipForm.speaker}
                onChange={e => setClipForm({ ...clipForm, speaker: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>
            <div>
              <label className="block text-slate-800 mb-1">Clip Duration</label>
              <input
                type="text"
                required
                value={clipForm.duration}
                onChange={e => setClipForm({ ...clipForm, duration: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-red-600"
                placeholder="1:45 min"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-800 mb-1">Full Long Video Link on YouTube</label>
            <input
              type="url"
              required
              value={clipForm.youtubeFullUrl}
              onChange={e => setClipForm({ ...clipForm, youtubeFullUrl: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-red-600"
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1">Key Spiritual Excerpt Quote</label>
            <textarea
              rows="2"
              required
              value={clipForm.excerpt}
              onChange={e => setClipForm({ ...clipForm, excerpt: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-red-600"
              placeholder="The golden sentence or revelation in this snippet..."
            ></textarea>
          </div>

          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={() => setIsClipModalOpen(false)}
              className="w-1/2 py-2.5 rounded-xl bg-slate-100 text-slate-800 font-bold text-sm hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 py-2.5 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 shadow"
            >
              Save Clip
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
