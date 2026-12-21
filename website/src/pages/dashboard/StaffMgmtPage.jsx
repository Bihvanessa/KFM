import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DataTable } from '../../components/dashboard/DataTable';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';

export const StaffMgmtPage = () => {
  const { staff, addStaff, updateStaff, deleteStaff } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const [form, setForm] = useState({
    name: '',
    role: '',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    bio: '',
    email: '',
    displayOrder: 1,
    isVisible: true
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (editingStaff) {
      updateStaff(editingStaff.id, form);
      setEditingStaff(null);
    } else {
      addStaff(form);
      setIsModalOpen(false);
    }
  };

  const columns = [
    {
      header: 'Staff Profile & Name',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <img src={row.photo} alt="" className="w-10 h-10 rounded-full object-cover border" />
          <div>
            <p className="font-bold text-on-surface text-xs">{row.name}</p>
            <p className="text-[10px] text-primary font-semibold">{row.role}</p>
          </div>
        </div>
      )
    },
    { header: 'Email Contact', accessor: 'email' },
    { header: 'Sort Order', accessor: 'displayOrder' },
    {
      header: 'Visibility',
      cell: (row) => (
        <Badge variant={row.isVisible ? 'success' : 'warning'}>
          {row.isVisible ? 'Visible' : 'Hidden'}
        </Badge>
      )
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setEditingStaff(row); setForm(row); }}
            className="p-1.5 rounded-lg bg-surface-container-high text-on-surface"
            title="Edit Staff"
          >
            <span className="material-symbols-outlined text-sm">edit</span>
          </button>
          <button
            onClick={() => updateStaff(row.id, { isVisible: !row.isVisible })}
            className="p-1.5 rounded-lg bg-surface-container-high text-on-surface"
            title="Toggle Visibility"
          >
            <span className="material-symbols-outlined text-sm">{row.isVisible ? 'visibility_off' : 'visibility'}</span>
          </button>
          <button
            onClick={() => deleteStaff(row.id)}
            className="p-1.5 rounded-lg bg-error-container text-on-error-container"
            title="Delete Staff"
          >
            <span className="material-symbols-outlined text-sm">delete</span>
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-on-surface">Staff & Pastoral Profiles</h1>
          <p className="text-xs text-on-surface-variant">Assistant Pastor Administration — Pastoral Roster</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 rounded-full bg-primary text-white font-extrabold text-xs hover:bg-primary-hover shadow flex items-center gap-1.5 touch-target"
        >
          <span className="material-symbols-outlined text-base">person_add</span>
          Add Staff Profile
        </button>
      </div>

      <DataTable columns={columns} data={staff} emptyMessage="No staff profiles configured" />

      {/* Add / Edit Staff Modal */}
      <Modal
        isOpen={isModalOpen || !!editingStaff}
        onClose={() => { setIsModalOpen(false); setEditingStaff(null); }}
        title={editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-on-surface mb-1">Full Name & Title</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
              placeholder="e.g. Pastor Grace Bih"
            />
          </div>

          <div>
            <label className="block text-on-surface mb-1">Ministry Role / Position</label>
            <input
              type="text"
              required
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
              placeholder="e.g. Resident Pastor"
            />
          </div>

          <div>
            <label className="block text-on-surface mb-1">Photo Image URL</label>
            <input
              type="url"
              required
              value={form.photo}
              onChange={e => setForm({ ...form, photo: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-on-surface mb-1">Official Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-on-surface mb-1">Biography</label>
            <textarea
              rows="3"
              value={form.bio}
              onChange={e => setForm({ ...form, bio: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-surface-container-high bg-surface-container-low text-xs outline-none focus:ring-2 focus:ring-primary"
            ></textarea>
          </div>

          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={() => { setIsModalOpen(false); setEditingStaff(null); }}
              className="w-1/2 py-2 rounded-xl bg-surface-container-high text-on-surface font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary-hover"
            >
              Save Profile
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
