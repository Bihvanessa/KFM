import React, { useState } from 'react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';

/** Accepts youtube.com/watch?v=, youtu.be/, /live/ or /embed/ links and returns an embed URL. */
const toYouTubeEmbed = (url) => {
  const trimmed = (url || '').trim();
  const match = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|live\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : trimmed;
};

/** FR05 — Media Team manages the livestream shown on the public website. */
export const LivestreamMgmtPage = () => {
  const { livestream, updateLivestream } = useApp();
  const [form, setForm] = useState({
    title: livestream.title,
    url: livestream.embedUrl,
    isLive: livestream.isLive
  });

  const previewUrl = toYouTubeEmbed(form.url);
  const isValidUrl = /^https:\/\/www\.youtube\.com\/embed\/[\w-]{11}/.test(previewUrl);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidUrl) return;
    updateLivestream({ title: form.title.trim(), embedUrl: previewUrl, isLive: form.isLive });
  };

  const inputCls = 'w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-on-surface">Livestream</h1>
          <p className="text-xs text-on-surface-variant">Media Team — What visitors see when the service is live</p>
        </div>
        {livestream.isLive ? <Badge variant="live">● LIVE NOW</Badge> : <Badge>Offline</Badge>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-on-surface mb-1">Stream Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className={inputCls}
              placeholder="e.g. Sunday Worship Service"
            />
          </div>

          <div>
            <label className="block text-on-surface mb-1">YouTube Link</label>
            <input
              type="url"
              required
              value={form.url}
              onChange={e => setForm({ ...form, url: e.target.value })}
              className={inputCls}
              placeholder="https://www.youtube.com/live/…"
            />
            <p className={`mt-1 text-[11px] ${isValidUrl ? 'text-on-surface-variant' : 'text-red-700'}`}>
              {isValidUrl ? 'Paste any YouTube watch, live or share link.' : 'This is not a recognised YouTube link.'}
            </p>
          </div>

          <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-container-low cursor-pointer">
            <span>
              <span className="block text-on-surface">Show as LIVE on the website</span>
              <span className="block text-[11px] text-on-surface-variant font-medium">Turn off when the service ends.</span>
            </span>
            <input
              type="checkbox"
              checked={form.isLive}
              onChange={e => setForm({ ...form, isLive: e.target.checked })}
              className="w-5 h-5 accent-red-600"
            />
          </label>

          <button
            type="submit"
            disabled={!isValidUrl}
            className="w-full py-2.5 rounded-xl bg-primary text-white font-bold hover:bg-primary-hover disabled:opacity-50"
          >
            Save Livestream
          </button>

          {livestream.updatedAt && (
            <p className="text-[11px] text-on-surface-variant font-medium text-center">
              Last updated {livestream.updatedAt}{livestream.updatedBy ? ` by ${livestream.updatedBy}` : ''}
            </p>
          )}
        </form>

        <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-sm space-y-3">
          <p className="text-xs font-bold text-on-surface px-2">Preview</p>
          <div className="aspect-video rounded-2xl overflow-hidden bg-slate-900">
            {isValidUrl ? (
              <iframe
                src={previewUrl}
                title="Livestream preview"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">No preview</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
