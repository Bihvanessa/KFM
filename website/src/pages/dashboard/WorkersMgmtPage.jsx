import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DataTable } from '../../components/dashboard/DataTable';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { DEPARTMENTS, ROLES } from '../../data/mockUsers';

export const WorkersMgmtPage = () => {
  const { workers, addWorker, updateWorkerRole, toggleWorkerStatus, approveWorker, rejectWorker } = useApp();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const pendingWorkers = workers.filter(w => w.status === 'Pending');
  const activeWorkers = workers.filter(w => w.status !== 'Pending');

  const [form, setForm] = useState({
    name: '',
    email: '',
    role: ROLES.MEDIA,
    phone: '',
    department: DEPARTMENTS.MEDIA
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addWorker(form);
    setIsAddModalOpen(false);
    setForm({
      name: '',
      email: '',
      role: ROLES.MEDIA,
      phone: '',
      department: DEPARTMENTS.MEDIA
    });
  };

  const columns = [
    {
      header: 'Worker Name & Contact',
      cell: (row) => (
        <div>
          <p className="font-bold text-slate-900 text-xs">{row.name}</p>
          <p className="text-[10px] text-slate-500">{row.email} • {row.phone}</p>
        </div>
      )
    },
    {
      header: 'Department',
      cell: (row) => (
        <span className="font-bold text-xs text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
          {row.department}
        </span>
      )
    },
    {
      header: 'Assigned Role',
      cell: (row) => (
        <select
          value={row.role}
          onChange={(e) => updateWorkerRole(row.id, e.target.value)}
          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-900 outline-none"
        >
          {Object.values(ROLES).map(r => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      )
    },
    {
      header: 'Account Status',
      cell: (row) => (
        <Badge variant={row.status === 'Active' ? 'success' : 'danger'}>
          {row.status}
        </Badge>
      )
    },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          onClick={() => toggleWorkerStatus(row.id)}
          className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
            row.status === 'Active'
              ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
              : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
          }`}
        >
          {row.status === 'Active' ? 'Deactivate' : 'Activate'}
        </button>
      )
    }
  ];

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Worker Accounts & RBAC Approvals</h1>
          <p className="text-xs text-slate-500">System Admin Portal — Approve new registrations & manage department access</p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-5 py-2.5 rounded-full bg-blue-700 text-white font-extrabold text-xs hover:bg-blue-800 shadow flex items-center gap-1.5 touch-target"
        >
          <span className="material-symbols-outlined text-base">person_add</span>
          Add Worker Directly
        </button>
      </div>

      {/* PENDING APPROVAL REQUESTS SECTION */}
      <div className="bg-amber-50/70 border-2 border-amber-300 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500 animate-ping"></span>
            <h2 className="text-lg font-black text-amber-950">
              Pending Worker Registrations ({pendingWorkers.length})
            </h2>
          </div>
          <span className="text-xs text-amber-800 font-bold">
            Requires System Admin Authorization
          </span>
        </div>

        {pendingWorkers.length === 0 ? (
          <p className="text-xs text-amber-800 italic bg-amber-100/50 p-4 rounded-2xl">
            No pending worker registration requests at this time. All worker accounts are authorized.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingWorkers.map(req => (
              <div key={req.id} className="bg-white rounded-2xl p-5 border border-amber-200 shadow-sm space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-black text-sm text-slate-900">{req.name}</h3>
                    <p className="text-xs text-slate-500">{req.email} • {req.phone}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase">
                    Pending
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                  <p className="text-slate-700">
                    <strong>Department: </strong>
                    <span className="text-blue-700 font-bold">{req.department}</span>
                  </p>
                  <p className="text-slate-700">
                    <strong>Desired Role: </strong>
                    <span className="font-bold">{req.role}</span>
                  </p>
                  {req.notes && (
                    <p className="text-slate-600 text-[11px] italic mt-1">
                      "{req.notes}"
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => approveWorker(req.id)}
                    className="w-1/2 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow transition-all flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">check</span>
                    Approve Worker
                  </button>
                  <button
                    onClick={() => rejectWorker(req.id)}
                    className="w-1/2 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ACTIVE WORKERS TABLE */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900">Active Authorized Ministry Workers</h3>
        <DataTable columns={columns} data={activeWorkers} emptyMessage="No active workers found" />
      </div>

      {/* ADD WORKER MODAL */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Ministry Worker"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-slate-800 mb-1">Full Legal Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="e.g. David Enow"
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1">Official Worker Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="david@kfmchurch.org"
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1">Phone Number (WhatsApp)</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="+237 6xx xxx xxx"
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1">Ministry Department</label>
            <select
              value={form.department}
              onChange={e => setForm({ ...form, department: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
            >
              {Object.values(DEPARTMENTS).map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-800 mb-1">Assigned System Role</label>
            <select
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
            >
              {Object.values(ROLES).map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div className="pt-4 flex gap-3">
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
              Add Worker
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
