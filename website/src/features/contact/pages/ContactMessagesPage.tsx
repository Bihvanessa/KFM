import { useEffect, useState } from 'react';
import { Archive, ArchiveRestore, CheckCheck, Inbox, Mail, MailOpen, MessageCircle, Phone, Trash2 } from 'lucide-react';
import type { ContactMessage } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Avatar, EmptyState, PageHeader, Panel, SegmentedTabs, rise } from '@/features/dashboard/ui/kit';
import { fmtDate, timeAgo } from '@/features/dashboard/ui/format';
import { ConfirmDialog, IconButton, SearchField, SecondaryButton, Sheet } from '@/features/dashboard/ui/overlays';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

type Box = 'inbox' | 'replied' | 'archived';
const inBox = (m: ContactMessage, box: Box) =>
  box === 'archived' ? m.status === 'Archived' : box === 'replied' ? m.status === 'Replied' : m.status === 'New' || m.status === 'Read';

/** "+237 677 456 789" → "237677456789" for WhatsApp links. Cameroon numbers without a code get 237. */
const waNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 9 ? `237${digits}` : digits;
};

const useWide = () => {
  const query = '(min-width: 1024px)';
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide;
};

interface AppSlice {
  contactMessages: ContactMessage[];
  updateContactMessageStatus: (id: string, s: ContactMessage['status']) => void;
  deleteContactMessage: (id: string) => void;
}

/** FR11: messages sent through the website's contact form. */
export const ContactMessagesPage = () => {
  const app = useApp() as unknown as AppSlice;
  const messages = [...app.contactMessages].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const wide = useWide();
  const [box, setBox] = useState<Box>('inbox');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<ContactMessage | null>(null);

  const q = query.trim().toLowerCase();
  const shown = messages.filter((m) => inBox(m, box) && (!q || [m.name, m.email, m.subject, m.message].some((v) => v?.toLowerCase().includes(q))));
  const open = messages.find((m) => m.id === openId) ?? null;
  const unread = messages.filter((m) => m.status === 'New').length;

  const select = (m: ContactMessage) => {
    setOpenId(m.id);
    if (m.status === 'New') app.updateContactMessageStatus(m.id, 'Read');
  };
  const setStatus = (m: ContactMessage, s: ContactMessage['status']) => {
    app.updateContactMessageStatus(m.id, s);
    if (s === 'Archived' || s === 'Replied') setOpenId(null);
  };

  /* The open message, used in the right pane (computer) or a panel (phone) */
  const reader = (m: ContactMessage) => (
    <div>
      <div className="flex items-start gap-4">
        <Avatar name={m.name} size={48} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-kfm-navy-ink">{m.name}</p>
          <p className="mt-0.5 break-all text-sm text-slate-500">{m.email}</p>
          {m.phone && <p className="text-sm text-slate-500">{m.phone}</p>}
        </div>
        <p className="shrink-0 text-right text-[13px] text-slate-400">{fmtDate(m.submittedAt)}</p>
      </div>

      <h2 className="mt-7 font-display text-[1.6rem] leading-snug text-kfm-navy-ink">{m.subject}</h2>
      <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-slate-600">{m.message}</p>

      <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
        <a
          href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
          onClick={() => app.updateContactMessageStatus(m.id, 'Replied')}
          className="btn-main inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold"
        >
          <Mail className="h-4 w-4" /> Reply by email
        </a>
        {m.phone && (
          <a
            href={`https://wa.me/${waNumber(m.phone)}?text=${encodeURIComponent(`Hello ${m.name.split(' ')[0]}, this is KFM Global replying to your message "${m.subject}".`)}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => app.updateContactMessageStatus(m.id, 'Replied')}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-kfm-navy-ink ring-1 ring-slate-200 hover:ring-kfm-navy-ink"
          >
            <MessageCircle className="h-4 w-4" /> Reply on WhatsApp
          </a>
        )}
        {m.phone && (
          <a
            href={`tel:${m.phone.replace(/\s/g, '')}`}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-kfm-navy-ink ring-1 ring-slate-200 hover:ring-kfm-navy-ink"
          >
            <Phone className="h-4 w-4" /> Call
          </a>
        )}
        {m.status !== 'Replied' && (
          <SecondaryButton Icon={CheckCheck} onClick={() => setStatus(m, 'Replied')}>
            Mark as replied
          </SecondaryButton>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-4">
        {m.status === 'Archived' ? (
          <SecondaryButton size="sm" Icon={ArchiveRestore} onClick={() => setStatus(m, 'Read')} className="ring-0">
            Move to inbox
          </SecondaryButton>
        ) : (
          <SecondaryButton size="sm" Icon={Archive} onClick={() => setStatus(m, 'Archived')} className="ring-0">
            Archive
          </SecondaryButton>
        )}
        {m.status !== 'New' && m.status !== 'Archived' && (
          <SecondaryButton size="sm" Icon={MailOpen} onClick={() => (app.updateContactMessageStatus(m.id, 'New'), setOpenId(null))} className="ring-0">
            Mark unread
          </SecondaryButton>
        )}
        <SecondaryButton size="sm" Icon={Trash2} onClick={() => setToDelete(m)} className="ml-auto ring-0 hover:!text-kfm-rose-hover">
          Delete
        </SecondaryButton>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Secretariat"
        title="Contact Messages"
        intro={unread ? `${unread} new message${unread === 1 ? '' : 's'} from the website's contact form.` : "Messages from the website's contact form. You're all caught up."}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <Panel {...rise(1)} bodyClassName="p-0">
          <div className="space-y-3 border-b border-slate-100 p-4">
            <SegmentedTabs
              label="Folder"
              value={box}
              onChange={(v) => {
                setBox(v);
                setOpenId(null);
              }}
              className="w-full [&>button]:flex-1 [&>button]:justify-center"
              tabs={[
                { value: 'inbox', label: 'Inbox', count: messages.filter((m) => inBox(m, 'inbox')).length },
                { value: 'replied', label: 'Replied' },
                { value: 'archived', label: 'Archived' },
              ]}
            />
            <div className="[&>label]:w-full">
              <SearchField value={query} onChange={setQuery} placeholder="Search messages" />
            </div>
          </div>

          {shown.length === 0 ? (
            <EmptyState Icon={Inbox} title={q ? 'No messages match your search' : box === 'inbox' ? 'Inbox is empty' : `No ${box} messages`}>
              {box === 'inbox' && !q ? 'New messages from the website will appear here.' : undefined}
            </EmptyState>
          ) : (
            <ul className="max-h-[70vh] divide-y divide-slate-100 overflow-y-auto">
              {shown.map((m) => {
                const isNew = m.status === 'New';
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => select(m)}
                      className={cx(
                        'flex w-full gap-3 px-4 py-4 text-left transition-colors',
                        openId === m.id ? 'bg-kfm-blue-mist/70' : 'hover:bg-slate-50',
                      )}
                    >
                      <span className="mt-1.5 w-2 shrink-0">{isNew && <span className="block h-2 w-2 rounded-full bg-kfm-blue" aria-label="New" />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className={cx('truncate text-kfm-navy-ink', isNew ? 'font-bold' : 'font-semibold')}>{m.name}</span>
                          <span className="shrink-0 text-xs text-slate-400">{timeAgo(m.submittedAt)}</span>
                        </span>
                        <span className={cx('mt-0.5 block truncate text-sm', isNew ? 'font-semibold text-kfm-navy-ink' : 'text-slate-600')}>{m.subject}</span>
                        <span className="mt-0.5 block truncate text-[13px] text-slate-400">{m.message}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        {wide && (
          <Panel {...rise(2)} className="sticky top-28">
            {open ? (
              reader(open)
            ) : (
              <EmptyState Icon={Mail} title="Choose a message">
                Pick a message on the left to read it and reply.
              </EmptyState>
            )}
          </Panel>
        )}
      </div>

      {!wide && (
        <Sheet open={!!open} onClose={() => setOpenId(null)} title="Message">
          {open && reader(open)}
        </Sheet>
      )}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={() => {
          if (!toDelete) return;
          app.deleteContactMessage(toDelete.id);
          setOpenId(null);
        }}
        title="Delete this message?"
      >
        The message from {toDelete?.name} will be removed for everyone. To keep it out of the way, archive it instead.
      </ConfirmDialog>
    </div>
  );
};
