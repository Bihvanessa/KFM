import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DataTable } from '../../components/dashboard/DataTable';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';

export const DevotionalsMgmtPage = () => {
  const { devotionals, addDevotional, deleteDevotional } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    author: 'Pastor Mary Fon',
    date: new Date().toISOString().substring(0, 10),
    passage: 'Psalm 23:1',
    content: '',
    status: 'published'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addDevotional(form);
    setIsModalOpen(false);
    setForm({
      title: '',
      author: 'Pastor Mary Fon',
      date: new Date().toISOString().substring(0, 10),
      passage: 'Psalm 23:1',
      content: '',
      status: 'published'
    });
  };

  const columns = [
    {
      header: 'Devotional Title',
      cell: (row) => (
        <div>
          <p className="font-bold text-on-surface text-xs">{row.title}</p>
          <span className="text-[10px] text-primary font-semibold">Passage: {row.passage}</span>
        </div>
      )
    },
    { header: 'Author', accessor: 'author' },
    { header: 'Date', accessor: 'date' },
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
        <button
          onClick={() => deleteDevotional(row.id)}
          className="p-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-800"
          title="Delete Devotional"
        >
          <span className="material-symbols-outlined text-sm">delete</span>
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-on-surface">Daily Devotionals & Articles</h1>
          <p className="text-xs text-on-surface-variant">Assistant Pastor Content Portal — Daily Manna</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 rounded-full bg-primary text-white font-extrabold text-xs hover:bg-primary-hover shadow flex items-center gap-1.5 touch-target"
        >
          <span className="material-symbols-outlined text-base">post_add</span>
          Write Devotional
        </button>
      </div>

      <DataTable columns={columns} data={devotionals} emptyMessage="No devotionals published yet" />

      {/* Write Devotional Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Write New Daily Devotional"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-on-surface mb-1">Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
              placeholder="e.g. Daily Manna: Walking in His Light"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-on-surface mb-1">Author</label>
              <input
                type="text"
                required
                value={form.author}
                onChange={e => setForm({ ...form, author: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-on-surface mb-1">Scripture Passage</label>
              <input
                type="text"
                required
                value={form.passage}
                onChange={e => setForm({ ...form, passage: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
                placeholder="e.g. Psalm 119:105"
              />
            </div>
          </div>

          <div>
            <label className="block text-on-surface mb-1">Devotional Meditation Text</label>
            <textarea
              rows="4"
              required
              value={form.content}
              onChange={e => setForm({ ...form, content: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
              placeholder="Type meditation message..."
            ></textarea>
          </div>

          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="w-1/2 py-2 rounded-xl bg-surface-container-high text-on-surface font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary-hover"
            >
              Publish Devotional
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
