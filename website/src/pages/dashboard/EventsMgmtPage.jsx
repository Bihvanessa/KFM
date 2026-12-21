import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DataTable } from '../../components/dashboard/DataTable';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';

export const EventsMgmtPage = () => {
  const { events, addEvent, updateEvent, deleteEvent, currentRole, ROLES } = useApp();
  const isSeniorPastor = currentRole === ROLES.SENIOR_PASTOR;

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const [form, setForm] = useState({
    title: '',
    date: new Date().toISOString().substring(0, 10),
    time: '18:00 WAT',
    location: 'Main Sanctuary & Live Online',
    isOnline: false,
    meetingLink: '',
    description: '',
    category: 'Worship Service',
    maxCapacity: 500,
    status: 'published',
    banner: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80'
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (editingEvent) {
      updateEvent(editingEvent.id, form);
      setEditingEvent(null);
    } else {
      addEvent(form);
      setIsAddModalOpen(false);
    }
  };

  const columns = [
    {
      header: 'Event Title & Category',
      cell: (row) => (
        <div>
          <p className="font-bold text-on-surface text-xs">{row.title}</p>
          <span className="text-[10px] text-secondary font-semibold">{row.category}</span>
        </div>
      )
    },
    { header: 'Date', accessor: 'date' },
    { header: 'Time', accessor: 'time' },
    {
      header: 'Location / Platform',
      cell: (row) => (
        <Badge variant={row.isOnline ? 'secondary' : 'default'}>
          {row.isOnline ? '🌐 Online' : '🏛 Sanctuary'}
        </Badge>
      )
    },
    {
      header: 'Registered',
      cell: (row) => `${row.registeredCount} / ${row.maxCapacity}`
    },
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
          {!isSeniorPastor && (
            <>
              <button
                onClick={() => { setEditingEvent(row); setForm(row); }}
                className="p-1.5 rounded-lg bg-surface-container-high text-on-surface"
                title="Edit Event"
              >
                <span className="material-symbols-outlined text-sm">edit</span>
              </button>
              <button
                onClick={() => deleteEvent(row.id)}
                className="p-1.5 rounded-lg bg-error-container text-on-error-container"
                title="Delete Event"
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
          <h1 className="text-2xl font-black text-on-surface">Events & Gatherings Management</h1>
          <p className="text-xs text-on-surface-variant">Secretary Administration & Event Scheduling</p>
        </div>

        {!isSeniorPastor && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-primary text-white font-extrabold text-xs hover:bg-primary-hover shadow flex items-center gap-1.5 touch-target"
          >
            <span className="material-symbols-outlined text-base">add_circle</span>
            Create New Event
          </button>
        )}
      </div>

      <DataTable columns={columns} data={events} emptyMessage="No events currently scheduled" />

      {/* Add / Edit Event Modal */}
      <Modal
        isOpen={isAddModalOpen || !!editingEvent}
        onClose={() => { setIsAddModalOpen(false); setEditingEvent(null); }}
        title={editingEvent ? 'Edit Event Details' : 'Create New Event'}
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-on-surface mb-1">Event Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-on-surface mb-1">Event Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-on-surface mb-1">Event Time</label>
              <input
                type="text"
                required
                value={form.time}
                onChange={e => setForm({ ...form, time: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
                placeholder="18:00 WAT"
              />
            </div>
          </div>

          <div>
            <label className="block text-on-surface mb-1">Location / Address</label>
            <input
              type="text"
              required
              value={form.location}
              onChange={e => setForm({ ...form, location: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isOnline"
              checked={form.isOnline}
              onChange={e => setForm({ ...form, isOnline: e.target.checked })}
              className="h-4 w-4 accent-primary"
            />
            <label htmlFor="isOnline" className="text-on-surface font-bold">This is a virtual / online event broadcast</label>
          </div>

          {form.isOnline && (
            <div>
              <label className="block text-on-surface mb-1">Zoom / YouTube Stream Link</label>
              <input
                type="url"
                value={form.meetingLink}
                onChange={e => setForm({ ...form, meetingLink: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          )}

          <div>
            <label className="block text-on-surface mb-1">Description</label>
            <textarea
              rows="3"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
            ></textarea>
          </div>

          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={() => { setIsAddModalOpen(false); setEditingEvent(null); }}
              className="w-1/2 py-2 rounded-xl bg-surface-container-high text-on-surface font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary-hover"
            >
              Save Event
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
