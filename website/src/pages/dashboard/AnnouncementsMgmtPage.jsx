import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DataTable } from '../../components/dashboard/DataTable';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';

export const AnnouncementsMgmtPage = () => {
  const { announcements, addAnnouncement, deleteAnnouncement } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    message: '',
    startDate: new Date().toISOString().substring(0, 10),
    endDate: '2026-09-30',
    priority: 'High'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addAnnouncement(form);
    setIsModalOpen(false);
    setForm({
      title: '',
      message: '',
      startDate: new Date().toISOString().substring(0, 10),
      endDate: '2026-09-30',
      priority: 'High'
    });
  };

  const columns = [
    {
      header: 'Announcement Title',
      cell: (row) => (
        <div>
          <p className="font-bold text-on-surface text-xs">{row.title}</p>
          <p className="text-[11px] text-on-surface-variant line-clamp-1">{row.message}</p>
        </div>
      )
    },
    { header: 'Start Date', accessor: 'startDate' },
    { header: 'End Date', accessor: 'endDate' },
    {
      header: 'Priority',
      cell: (row) => (
        <Badge variant={row.priority === 'High' ? 'danger' : 'secondary'}>
          {row.priority} Priority
        </Badge>
      )
    },
    {
      header: 'Status',
      cell: (row) => (
        <Badge variant={row.status === 'active' ? 'success' : 'default'}>
          {row.status.toUpperCase()}
        </Badge>
      )
    },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          onClick={() => deleteAnnouncement(row.id)}
          className="p-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-800"
          title="Delete Announcement"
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
          <h1 className="text-2xl font-black text-on-surface">Announcements & Notice Banners</h1>
          <p className="text-xs text-on-surface-variant">Secretary Desk — Sanctuary & Website Notices</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 rounded-full bg-primary text-white font-extrabold text-xs hover:bg-primary-hover shadow flex items-center gap-1.5 touch-target"
        >
          <span className="material-symbols-outlined text-base">campaign</span>
          Post Announcement
        </button>
      </div>

      <DataTable columns={columns} data={announcements} emptyMessage="No active announcements" />

      {/* Post Announcement Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Post New Church Announcement"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-on-surface mb-1">Announcement Headline</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-on-surface mb-1">Notice Details</label>
            <textarea
              rows="3"
              required
              value={form.message}
              onChange={e => setForm({ ...form, message: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-on-surface mb-1">Start Date</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={e => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-on-surface mb-1">End Date</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={e => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-on-surface mb-1">Priority Level</label>
            <select
              value={form.priority}
              onChange={e => setForm({ ...form, priority: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="High">High Priority (Main Banner)</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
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
              Post Announcement
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
