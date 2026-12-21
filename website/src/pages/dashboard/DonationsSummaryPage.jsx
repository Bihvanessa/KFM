import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/dashboard/StatCard';
import { DataTable } from '../../components/dashboard/DataTable';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const DonationsSummaryPage = () => {
  const { donations, donationStats, partners, addDonation } = useApp();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [filterPurpose, setFilterPurpose] = useState('All');

  const [form, setForm] = useState({
    donorName: '',
    donorEmail: '',
    amount: '',
    purpose: 'Tithes & General Offering',
    paymentMethod: 'Bank Transfer / Mobile Money',
    date: new Date().toISOString().substring(0, 10)
  });

  const handleAddEntry = (e) => {
    e.preventDefault();
    addDonation(form);
    setIsAddModalOpen(false);
    setForm({
      donorName: '',
      donorEmail: '',
      amount: '',
      purpose: 'Tithes & General Offering',
      paymentMethod: 'Bank Transfer / Mobile Money',
      date: new Date().toISOString().substring(0, 10)
    });
  };

  const filteredData = donations.filter(item => {
    if (filterPurpose === 'All') return true;
    return item.purpose.toLowerCase().includes(filterPurpose.toLowerCase());
  });

  const columns = [
    { header: 'Ledger Ref', accessor: 'id' },
    {
      header: 'Donor / Source',
      cell: (row) => (
        <div>
          <p className="font-bold text-slate-900 text-xs">{row.donorName}</p>
          <p className="text-[10px] text-slate-500">{row.donorEmail}</p>
        </div>
      )
    },
    {
      header: 'Purpose / Fund Allocation',
      cell: (row) => (
        <span className="font-bold text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
          {row.purpose}
        </span>
      )
    },
    { header: 'Payment Method', accessor: 'paymentMethod' },
    {
      header: 'Amount (XAF)',
      cell: (row) => (
        <span className="font-black text-emerald-700 text-xs">
          {row.amount.toLocaleString()} XAF
        </span>
      )
    },
    { header: 'Transaction Date', accessor: 'date' },
    {
      header: 'Audit Status',
      cell: (row) => <Badge variant="success">{row.status}</Badge>
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Financial Secretary Treasury & Ledger</h1>
          <p className="text-xs text-slate-500">
            Article V By-Laws: Financial administration of tithes, building fund, charity relief, and covenant stewardship
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-5 py-2.5 rounded-full bg-blue-700 text-white font-extrabold text-xs hover:bg-blue-800 shadow flex items-center gap-1.5 touch-target"
        >
          <span className="material-symbols-outlined text-base">add_circle</span>
          Record New Financial Transaction
        </button>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Total Treasury Assets"
          value={`${(donationStats.totalAmount / 1000000).toFixed(2)}M XAF`}
          icon="account_balance"
          change="Audited"
          changeType="positive"
          subtitle="Tithes & Offerings"
          accent="emerald"
          progress={82}
        />
        <StatCard
          title="Charity Disbursements"
          value="3.2M XAF"
          icon="volunteer_activism"
          change="Charity Arm"
          changeType="positive"
          subtitle="Relief to the Needy"
          accent="indigo"
          progress={65}
        />
        <StatCard
          title="Building Sanctuary Fund"
          value="8.5M XAF"
          icon="domain"
          change="Cathedral Project"
          changeType="positive"
          subtitle="Capital Projects"
          accent="blue"
          progress={75}
        />
        <StatCard
          title="Covenant Partners"
          value={partners.length}
          icon="handshake"
          change="Active Covenants"
          changeType="positive"
          subtitle="Official Partners"
          accent="amber"
          progress={88}
        />
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700">Filter Purpose:</span>
          <select
            value={filterPurpose}
            onChange={e => setFilterPurpose(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold outline-none text-slate-900"
          >
            <option value="All">All Fund Allocations</option>
            <option value="Tithes">Tithes & General</option>
            <option value="Building">Building & Sanctuary Fund</option>
            <option value="Charity">Charity & Missions Relief</option>
          </select>
        </div>

        <span className="text-xs text-slate-500 font-medium">
          Showing {filteredData.length} recorded ledger entries
        </span>
      </div>

      {/* Transactions Table */}
      <div className="space-y-3">
        <h3 className="text-lg font-bold text-slate-900">Official Treasury Transactions Record</h3>
        <DataTable columns={columns} data={filteredData} emptyMessage="No transactions recorded" />
      </div>

      {/* RECORD TRANSACTION MODAL */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Record New Treasury Entry"
      >
        <form onSubmit={handleAddEntry} className="space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-slate-800 mb-1">Donor Name / Collection Source</label>
            <input
              type="text"
              required
              value={form.donorName}
              onChange={e => setForm({ ...form, donorName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="e.g. Sunday Morning Service Collection"
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1">Donor Contact / Treasury Reference</label>
            <input
              type="text"
              value={form.donorEmail}
              onChange={e => setForm({ ...form, donorEmail: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="e.g. treasury-desk@kfmchurch.org"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-800 mb-1">Amount (XAF)</label>
              <input
                type="number"
                required
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
                placeholder="50000"
              />
            </div>

            <div>
              <label className="block text-slate-800 mb-1">Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-800 mb-1">Fund Purpose / Allocation</label>
            <select
              value={form.purpose}
              onChange={e => setForm({ ...form, purpose: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value="Tithes & General Offering">Tithes & General Offering</option>
              <option value="Building & Sanctuary Fund">Building & Sanctuary Fund</option>
              <option value="Charity & Needy Relief Fund">Charity & Needy Relief Fund (4th Arm)</option>
              <option value="Covenant Partnership Stewardship">Covenant Partnership Stewardship</option>
              <option value="Missions & Outreaches">Missions & Outreaches</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-800 mb-1">Channel / Payment Method</label>
            <select
              value={form.paymentMethod}
              onChange={e => setForm({ ...form, paymentMethod: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value="Bank Transfer">Bank Transfer (Sanctuary Account)</option>
              <option value="Mobile Money (MTN/Orange)">Mobile Money (MTN/Orange)</option>
              <option value="Cash / Cheque Collection">Cash / Cheque Collection</option>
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
              Save to Ledger
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
