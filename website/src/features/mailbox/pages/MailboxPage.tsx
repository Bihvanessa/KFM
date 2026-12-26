import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, ArchiveRestore, Forward, Inbox, Mail, MailOpen, Paperclip, Reply, Send, Trash2 } from 'lucide-react';
import { MAILBOXES, can, type MailMessage, type MailThread, type Role } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { api } from '@/lib/api';
import { Avatar, EmptyState, PageHeader, Panel, SegmentedTabs, Skeleton, StatusPill, fieldCls, rise, type PillTone } from '@/features/dashboard/ui/kit';
import { fmtDate, timeAgo } from '@/features/dashboard/ui/format';
import { ConfirmDialog, PrimaryButton, SearchField, SecondaryButton, Sheet } from '@/features/dashboard/ui/overlays';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

const LIST = ['mail'];
const STATUS: Record<string, { label: string; tone: PillTone }> = {
  new: { label: 'New', tone: 'blue' },
  read: { label: 'Opened', tone: 'neutral' },
  replied: { label: 'Replied', tone: 'green' },
  archived: { label: 'Archived', tone: 'neutral' },
};
const address = (mailbox: string) => MAILBOXES.find((b) => b.key === mailbox)?.address ?? `${mailbox}@kingdomfellowshipglobal.org`;
const sizeLabel = (n?: number | null) => (!n ? '' : n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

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
  currentRole: Role | null;
  currentRoles: Role[];
  showToast: (m: string, t?: string) => void;
  refreshMailNew: () => void;
}

/** One email in the conversation. */
const Message = ({ m }: { m: MailMessage }) => {
  const mine = m.direction === 'out';
  return (
    <article className={cx('rounded-2xl p-4 sm:p-5', mine ? 'bg-kfm-blue-mist/50' : 'bg-slate-50')}>
      <header className="flex items-start gap-3">
        <Avatar name={m.fromName || m.fromEmail} size={36} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-kfm-navy-ink">
            {mine ? `${m.fromName} (reply from ${m.fromEmail})` : m.fromName || m.fromEmail}
          </p>
          <p className="truncate text-[13px] text-slate-500">{mine ? `To ${m.to.join(', ')}` : m.fromName ? m.fromEmail : `To ${m.to.join(', ')}`}</p>
        </div>
        <p className="shrink-0 text-[12.5px] text-slate-400">{fmtDate(m.createdAt)}</p>
      </header>
      <div className="mt-4 whitespace-pre-line break-words text-[15px] leading-relaxed text-slate-700">{m.text || '(This email has no text.)'}</div>
      {m.attachments.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {m.attachments.map((a) => (
            <li key={a.id}>
              <a
                href={`/api/mail/${m.id}/files/${encodeURIComponent(a.id)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex max-w-[16rem] items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-kfm-navy-ink ring-1 ring-slate-200 hover:ring-kfm-navy-ink"
              >
                <Paperclip className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{a.filename}</span>
                {a.size ? <span className="shrink-0 font-normal text-slate-400">{sizeLabel(a.size)}</span> : null}
              </a>
            </li>
          ))}
        </ul>
      )}
      {!mine && m.forwardedTo.length > 0 && (
        <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-slate-400">
          <Forward className="h-3.5 w-3.5" /> A copy went to {m.forwardedTo.join(', ')}
        </p>
      )}
    </article>
  );
};

/** The open conversation with the reply box. */
const Reader = ({ id, onGone }: { id: string; onGone: () => void }) => {
  const app = useApp() as unknown as AppSlice;
  const qc = useQueryClient();
  const [text, setText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => setText(''), [id]);

  const thread = useQuery({
    queryKey: ['mail', id],
    queryFn: () => api<{ messages: MailMessage[] }>(`/mail/${id}`),
  });
  // Opening marks it as read: update the list and the overview count
  useEffect(() => {
    if (!thread.data) return;
    qc.setQueryData<{ threads: MailThread[] }>(LIST, (old) =>
      old ? { threads: old.threads.map((t) => (t.id === id && t.status === 'new' ? { ...t, status: 'read' } : t)) } : old,
    );
    app.refreshMailNew();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thread.data, id]);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: LIST });
    qc.invalidateQueries({ queryKey: ['mail', id] });
    app.refreshMailNew();
  };
  const fail = (err: Error) => app.showToast(err.message || 'That did not work. Please try again.', 'error');

  const reply = useMutation({
    mutationFn: () => api(`/mail/${id}/reply`, { body: { text } }),
    onSuccess: () => {
      setText('');
      refresh();
      app.showToast('Reply sent.');
    },
    onError: fail,
  });
  const setStatus = useMutation({
    mutationFn: (status: string) => api(`/mail/${id}`, { method: 'PATCH', body: { status } }),
    onSuccess: (_, status) => {
      refresh();
      app.showToast(status === 'archived' ? 'Moved to Archived.' : status === 'new' ? 'Marked as unread.' : 'Moved back to the Inbox.', 'info');
      if (status === 'archived' || status === 'new') onGone();
    },
    onError: fail,
  });
  const remove = useMutation({
    mutationFn: () => api(`/mail/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.removeQueries({ queryKey: ['mail', id] });
      refresh();
      onGone();
      app.showToast('Email deleted.', 'warning');
    },
    onError: fail,
  });

  if (thread.isPending)
    return (
      <div className="space-y-4">
        <Skeleton className="h-7 w-2/3 rounded-lg" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  if (thread.isError || !thread.data.messages.length)
    return <EmptyState Icon={Inbox} title="This email is no longer here">It may have been deleted by someone else.</EmptyState>;

  const messages = thread.data.messages;
  const root = messages[0]!;
  const lastIn = [...messages].reverse().find((m) => m.direction === 'in') ?? root;
  const from = address(root.mailbox);
  const archived = root.status === 'archived';

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-400">To {from}</p>
        <h2 className="mt-1.5 break-words text-xl font-bold text-kfm-navy-ink">{root.subject || '(no subject)'}</h2>
      </div>

      <div className="space-y-3">
        {messages.map((m) => (
          <Message key={m.id} m={m} />
        ))}
      </div>

      <div>
        <label htmlFor={`reply-${id}`} className="flex items-center gap-2 text-[13px] font-semibold text-kfm-navy-ink">
          <Reply className="h-4 w-4" /> Reply to {lastIn.fromName || lastIn.fromEmail}
        </label>
        <textarea
          id={`reply-${id}`}
          rows={6}
          className={cx(fieldCls, 'mt-2')}
          value={text}
          maxLength={20000}
          disabled={reply.isPending}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Hello ${(lastIn.fromName || '').split(' ')[0] || 'there'}, thank you for writing to us…`}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-slate-400">
            Sent from {from} and signed with your name. Their earlier email is quoted below your words.
          </p>
          <PrimaryButton size="sm" Icon={Send} disabled={!text.trim() || reply.isPending} onClick={() => reply.mutate()}>
            {reply.isPending ? 'Sending…' : 'Send reply'}
          </PrimaryButton>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
        {archived ? (
          <SecondaryButton size="sm" Icon={ArchiveRestore} onClick={() => setStatus.mutate('read')}>
            Back to Inbox
          </SecondaryButton>
        ) : (
          <SecondaryButton size="sm" Icon={Archive} onClick={() => setStatus.mutate('archived')}>
            Archive
          </SecondaryButton>
        )}
        <SecondaryButton size="sm" Icon={Mail} onClick={() => setStatus.mutate('new')}>
          Mark unread
        </SecondaryButton>
        <SecondaryButton size="sm" Icon={Trash2} onClick={() => setConfirmDelete(true)} className="ml-auto ring-0 hover:!text-kfm-rose-hover">
          Delete
        </SecondaryButton>
      </div>

      <ConfirmDialog open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={() => remove.mutate()} title="Delete this email?">
        The email and the replies sent from here are removed from the Mailbox for everyone. The copy in Gmail stays. To keep it, archive it instead.
      </ConfirmDialog>
    </div>
  );
};

/** Where copies of new emails are forwarded (the System Admin changes it). */
const ForwardSettings = () => {
  const app = useApp() as unknown as AppSlice;
  const canChange = can(app.currentRoles, 'workers.manage');
  const settings = useQuery({ queryKey: ['mail', 'settings'], queryFn: () => api<{ forwardTo: string[]; updatedBy: string | null }>('/mail/settings') });
  const [value, setValue] = useState('');
  useEffect(() => setValue((settings.data?.forwardTo ?? []).join(', ')), [settings.data]);
  const save = useMutation({
    mutationFn: () =>
      api<{ forwardTo: string[] }>('/mail/settings', {
        method: 'PUT',
        body: { forwardTo: value.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean) },
      }),
    onSuccess: () => {
      settings.refetch();
      app.showToast('Forwarding saved.');
    },
    onError: (err: Error) => app.showToast(err.message, 'error'),
  });
  const list = settings.data?.forwardTo ?? [];
  const changed = value.split(/[\s,;]+/).filter(Boolean).join(',') !== list.join(',');

  return (
    <Panel {...rise(3)} title="Copies to Gmail">
      <p className="text-sm leading-relaxed text-slate-500">
        Every email that arrives at {MAILBOXES.map((b) => b.address).join(' or ')} is kept here and a copy is sent to{' '}
        {list.length ? <strong className="font-semibold text-kfm-navy-ink">{list.join(', ')}</strong> : 'nobody yet'}. Replying from Gmail answers from that Gmail
        address; replying here answers from the church address.
      </p>
      {canChange && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="forward-to" className="sr-only">
            Send copies to
          </label>
          <input
            id="forward-to"
            className={cx(fieldCls, 'sm:flex-1')}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="name@gmail.com (up to 3, separated by commas)"
          />
          <PrimaryButton size="sm" disabled={!changed || save.isPending} onClick={() => save.mutate()} className="sm:h-12">
            Save
          </PrimaryButton>
        </div>
      )}
    </Panel>
  );
};

export const MailboxPage = () => {
  const wide = useWide();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState<'inbox' | 'new' | 'archived'>('inbox');
  const [query, setQuery] = useState('');
  const openId = params.get('open');
  const setOpenId = (id: string | null) => setParams(id ? { open: id } : {}, { replace: true });

  const list = useQuery({
    queryKey: LIST,
    queryFn: () => api<{ threads: MailThread[] }>('/mail'),
    refetchInterval: 60_000, // new emails show up without reloading
  });
  const threads = list.data?.threads ?? [];
  const unread = threads.filter((t) => t.status === 'new');
  const q = query.trim().toLowerCase();
  const shown = threads.filter(
    (t) =>
      (tab === 'archived' ? t.status === 'archived' : t.status !== 'archived' && (tab === 'inbox' || t.status === 'new')) &&
      (!q || [t.fromName, t.fromEmail, t.subject, t.preview].some((v) => v?.toLowerCase().includes(q))),
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Secretariat"
        title="Mailbox"
        intro={
          unread.length
            ? `${unread.length} new email${unread.length === 1 ? '' : 's'} to ${MAILBOXES.map((b) => b.address).join(' and ')}.`
            : `Emails sent to ${MAILBOXES.map((b) => b.address).join(' and ')}. Reply from here and the answer comes from the church address.`
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <Panel {...rise(1)} bodyClassName="p-0">
          <div className="space-y-3 border-b border-slate-100 p-4">
            <SegmentedTabs
              label="Show"
              value={tab}
              onChange={(v) => setTab(v as typeof tab)}
              className="w-full [&>button]:flex-1 [&>button]:justify-center"
              tabs={[
                { value: 'inbox', label: 'Inbox' },
                { value: 'new', label: 'New', count: unread.length },
                { value: 'archived', label: 'Archived' },
              ]}
            />
            <div className="[&>label]:w-full">
              <SearchField value={query} onChange={setQuery} placeholder="Search by name, email or subject" />
            </div>
          </div>

          {list.isPending ? (
            <div className="space-y-3 p-4">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : list.isError ? (
            <EmptyState Icon={Inbox} title="The Mailbox could not load">
              {list.error.message}
            </EmptyState>
          ) : shown.length === 0 ? (
            <EmptyState Icon={q ? Inbox : MailOpen} title={q ? 'No email matches your search' : tab === 'archived' ? 'Nothing archived' : 'No emails here'}>
              {!q && tab !== 'archived' ? 'Emails sent to the church addresses will appear here.' : undefined}
            </EmptyState>
          ) : (
            <ul className="max-h-[70vh] divide-y divide-slate-100 overflow-y-auto">
              {shown.map((t) => {
                const isNew = t.status === 'new';
                const s = STATUS[t.status] ?? STATUS.read!;
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(t.id)}
                      className={cx('flex w-full gap-3 px-4 py-4 text-left transition-colors', openId === t.id ? 'bg-kfm-blue-mist/70' : 'hover:bg-slate-50')}
                    >
                      <span className="mt-1.5 w-2 shrink-0">{isNew && <span className="block h-2 w-2 rounded-full bg-kfm-blue" aria-label="New" />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className={cx('truncate text-kfm-navy-ink', isNew ? 'font-bold' : 'font-semibold')}>{t.fromName || t.fromEmail}</span>
                          <span className="shrink-0 text-xs text-slate-400">{timeAgo(t.lastAt)}</span>
                        </span>
                        <span className={cx('mt-0.5 block truncate text-sm', isNew ? 'font-semibold text-kfm-navy-ink' : 'text-slate-700')}>
                          {t.subject || '(no subject)'}
                        </span>
                        <span className="mt-0.5 block truncate text-[13px] text-slate-500">{t.preview}</span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <StatusPill tone={s.tone}>{s.label}</StatusPill>
                          <StatusPill tone="neutral">{t.mailbox}@</StatusPill>
                          {t.attachments.length > 0 && <Paperclip className="h-3.5 w-3.5 text-slate-400" aria-label="Has files" />}
                          {t.replies > 0 && <span className="text-xs text-slate-400">{t.replies + 1} messages</span>}
                        </span>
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
            {openId ? (
              <Reader id={openId} onGone={() => setOpenId(null)} />
            ) : (
              <EmptyState Icon={Mail} title="Choose an email">
                Pick an email on the left to read it and reply.
              </EmptyState>
            )}
          </Panel>
        )}
      </div>

      {!wide && (
        <Sheet open={!!openId} onClose={() => setOpenId(null)} title="Email">
          {openId && <Reader id={openId} onGone={() => setOpenId(null)} />}
        </Sheet>
      )}

      <ForwardSettings />
    </div>
  );
};
