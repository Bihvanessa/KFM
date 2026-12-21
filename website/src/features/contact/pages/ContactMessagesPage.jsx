import React, { useState } from 'react';
import { useApp } from '@/app/AppContext';
import { DataTable } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';

const STATUS_VARIANT = { New: 'warning', Read: 'default', Replied: 'success', Archived: 'secondary' };
const FILTERS = ['All', 'New', 'Read', 'Replied', 'Archived'];

/** FR11 — Secretary reviews and manages messages sent through the public contact form. */
export const ContactMessagesPage = () => {
  const { contactMessages, updateContactMessageStatus, deleteContactMessage } = useApp();
  const [filter, setFilter] = useState('All');
  const [openMessage, setOpenMessage] = useState(null);

  const visible = filter === 'All' ? contactMessages : contactMessages.filter(m => m.status === filter);

  const openAndMarkRead = (msg) => {
    setOpenMessage(msg);
    if (msg.status === 'New') updateContactMessageStatus(msg.id, 'Read');
  };

  const columns = [
    {
      header: 'From',
      cell: (row) => (
        <div>
          <p className="font-bold text-on-surface text-xs">{row.name}</p>
          <p className="text-[11px] text-on-surface-variant">{row.email}</p>
        </div>
      )
    },
    {
      header: 'Subject',
      cell: (row) => (
        <button onClick={() => openAndMarkRead(row)} className="text-left">
          <p className={`text-xs text-on-surface ${row.status === 'New' ? 'font-black' : 'font-semibold'}`}>{row.subject}</p>
          <p className="text-[11px] text-on-surface-variant line-clamp-1">{row.message}</p>
        </button>
      )
    },
    { header: 'Received', accessor: 'submittedAt' },
    {
      header: 'Status',
      cell: (row) => <Badge variant={STATUS_VARIANT[row.status] || 'default'}>{row.status}</Badge>
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-1.5">
          <button
            onClick={() => openAndMarkRead(row)}
            className="p-1.5 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-800"
            title="Open message"
          >
            <span className="material-symbols-outlined text-sm">visibility</span>
          </button>
          <button
            onClick={() => deleteContactMessage(row.id)}
            className="p-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-800"
            title="Delete message"
          >
            <span className="material-symbols-outlined text-sm">delete</span>
          </button>
        </div>
      )
    }
  ];

  const setStatus = (status) => {
    updateContactMessageStatus(openMessage.id, status);
    setOpenMessage({ ...openMessage, status });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-on-surface">Contact Messages</h1>
          <p className="text-xs text-on-surface-variant">Secretary Desk — Messages from the website contact form</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                filter === f
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-on-surface border-surface-container-high hover:bg-surface-container-low'
              }`}
            >
              {f}
              {f === 'New' && ` (${contactMessages.filter(m => m.status === 'New').length})`}
            </button>
          ))}
        </div>
      </div>

      <DataTable columns={columns} data={visible} emptyMessage="No messages in this view" />

      <Modal isOpen={!!openMessage} onClose={() => setOpenMessage(null)} title={openMessage?.subject || 'Message'}>
        {openMessage && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-surface-container-low">
              <div>
                <p className="text-on-surface-variant font-semibold">From</p>
                <p className="font-bold text-on-surface">{openMessage.name}</p>
              </div>
              <div>
                <p className="text-on-surface-variant font-semibold">Received</p>
                <p className="font-bold text-on-surface">{openMessage.submittedAt}</p>
              </div>
              <div>
                <p className="text-on-surface-variant font-semibold">Email</p>
                <a href={`mailto:${openMessage.email}`} className="font-bold text-primary break-all">{openMessage.email}</a>
              </div>
              <div>
                <p className="text-on-surface-variant font-semibold">Phone</p>
                {openMessage.phone
                  ? <a href={`tel:${openMessage.phone}`} className="font-bold text-primary">{openMessage.phone}</a>
                  : <p className="text-on-surface-variant">—</p>}
              </div>
            </div>

            <p className="text-sm text-on-surface whitespace-pre-line leading-relaxed">{openMessage.message}</p>

            <div className="pt-3 flex flex-wrap gap-2">
              <a
                href={`mailto:${openMessage.email}?subject=${encodeURIComponent('Re: ' + openMessage.subject)}`}
                onClick={() => setStatus('Replied')}
                className="flex-1 py-2 rounded-xl bg-primary text-white font-bold text-center hover:bg-primary-hover"
              >
                Reply by Email
              </a>
              <button
                onClick={() => setStatus('Archived')}
                className="flex-1 py-2 rounded-xl bg-surface-container-high text-on-surface font-bold"
              >
                Archive
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
