import { useEffect, useState } from 'react';
import { Download, GraduationCap, HandHeart, Handshake, Inbox, Mail, MessageCircle, Phone, Trash2, UserPlus, type LucideIcon } from 'lucide-react';
import {
  DISCIPLE_STAGES,
  DISCIPLE_STATUSES,
  NEWCOMER_STATUSES,
  PARTNER_STATUSES,
  PRAYER_STATUSES,
  can,
  type FollowUp,
  type Permission,
  type Role,
} from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Avatar, EmptyState, PageHeader, Panel, SegmentedTabs, StatusPill, fieldCls, rise, type PillTone } from '@/features/dashboard/ui/kit';
import { downloadCsv, fmtDate, timeAgo } from '@/features/dashboard/ui/format';
import { ConfirmDialog, SearchField, SecondaryButton, Sheet } from '@/features/dashboard/ui/overlays';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

type ListKey = 'prayerRequests' | 'newcomers' | 'disciples' | 'partners';

interface Kind {
  list: ListKey;
  perm: Permission;
  eyebrow: string;
  title: string;
  /** Sentence under the title */
  intro: (waiting: number) => string;
  Icon: LucideIcon;
  statuses: readonly string[];
  /** Statuses that still need someone to act (the "To follow up" tab) */
  open: readonly string[];
  /** One line under the name in the list */
  summary: (f: FollowUp) => string;
  /** The details shown when one is opened */
  details: (f: FollowUp) => [string, string | null | undefined][];
  /** How the WhatsApp message starts */
  hello: (first: string) => string;
  csv: string;
  confidential?: boolean;
}

const TONE: Record<string, PillTone> = {
  New: 'blue',
  Pending: 'blue',
  Praying: 'amber',
  Contacted: 'amber',
  Active: 'green',
  Answered: 'green',
  'Settled in': 'green',
  Completed: 'navy',
  Closed: 'neutral',
  Stopped: 'neutral',
  Inactive: 'neutral',
};

const KINDS: Record<ListKey, Kind> = {
  prayerRequests: {
    list: 'prayerRequests',
    perm: 'prayer.manage',
    eyebrow: 'Pastoral Care',
    title: 'Prayer Requests',
    intro: (n) =>
      n ? `${n} request${n === 1 ? '' : 's'} waiting for prayer. Only Pastoral Care can read these.` : 'Prayer requests from the Contact page. Only Pastoral Care can read these.',
    Icon: HandHeart,
    statuses: PRAYER_STATUSES,
    open: ['New', 'Praying'],
    summary: (f) => f.subject || f.message || '',
    details: (f) => [
      ['Subject', f.subject],
      ['Request', f.message],
    ],
    hello: (first) => `Hello ${first}, this is KFM Global. We received your prayer request and we are standing with you in prayer.`,
    csv: 'prayer-requests',
    confidential: true,
  },
  newcomers: {
    list: 'newcomers',
    perm: 'newcomers.manage',
    eyebrow: 'Pastoral Care',
    title: 'New Visitors',
    intro: (n) =>
      n
        ? `${n} visitor${n === 1 ? '' : 's'} not contacted yet. The website promised them a call from the welcome team.`
        : 'Connect cards from the About page. Everyone has been contacted.',
    Icon: UserPlus,
    statuses: NEWCOMER_STATUSES,
    open: ['New'],
    summary: (f) => f.guestStatus ?? '',
    details: (f) => [
      ['About them', f.guestStatus],
      ['Prayer or note', f.prayerRequest],
    ],
    hello: (first) => `Hello ${first}, this is the welcome team at KFM Global. Thank you for visiting us!`,
    csv: 'new-visitors',
  },
  disciples: {
    list: 'disciples',
    perm: 'discipleship.manage',
    eyebrow: 'Pastoral Care',
    title: 'School of Spiritual Foundation',
    intro: (n) => `${n} active disciple${n === 1 ? '' : 's'}. People who join on the Discipleship page appear here; the website promised them a call.`,
    Icon: GraduationCap,
    statuses: DISCIPLE_STATUSES,
    open: ['Active'],
    summary: (f) => (f.currentStage ?? '').replace(/\s*\(.*\)$/, ''),
    details: (f) => [
      ['Arm that draws them', f.armInterest],
      ['Their story', f.background],
    ],
    hello: (first) => `Hello ${first}, this is the pastoral team at KFM Global about the School of Spiritual Foundation.`,
    csv: 'discipleship-class',
  },
  partners: {
    list: 'partners',
    perm: 'partners.manage',
    eyebrow: 'Secretariat',
    title: 'Partners',
    intro: (n) =>
      n ? `${n} partnership form${n === 1 ? '' : 's'} waiting. The website promised a call from the Secretariat.` : 'Partnership forms from the website, and the partners network.',
    Icon: Handshake,
    statuses: PARTNER_STATUSES,
    open: ['Pending'],
    summary: (f) => f.pillar ?? '',
    details: (f) => [
      ['Partner number', f.reference],
      ['Way of partnering', f.pillar],
      ['Lives in', [f.city, f.country].filter(Boolean).join(', ')],
      ['Their note', f.commitmentNotes],
    ],
    hello: (first) => `Hello ${first}, this is the Secretariat of KFM Global about your partnership form.`,
    csv: 'partners',
  },
};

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

interface AppSlice extends Record<ListKey, FollowUp[]> {
  currentRole: Role | null;
  currentRoles: Role[];
  updateFollowUp: (list: ListKey, id: string, d: Partial<FollowUp>) => Promise<unknown>;
  deleteFollowUp: (list: ListKey, id: string) => Promise<unknown>;
}

const linkCls =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-kfm-navy-ink ring-1 ring-slate-200 hover:ring-kfm-navy-ink';

/** Private notes: saved when the worker presses Save. */
const Notes = ({ item, onSave, disabled }: { item: FollowUp; onSave: (note: string) => void; disabled?: boolean }) => {
  const [note, setNote] = useState(item.note ?? '');
  useEffect(() => setNote(item.note ?? ''), [item.id, item.note]);
  const changed = note.trim() !== (item.note ?? '').trim();
  return (
    <div>
      <label htmlFor={`note-${item.id}`} className="text-[13px] font-semibold text-kfm-navy-ink">
        Private notes <span className="font-normal text-slate-400">(only your team sees them)</span>
      </label>
      <textarea
        id={`note-${item.id}`}
        rows={3}
        className={cx(fieldCls, 'mt-2')}
        value={note}
        disabled={disabled}
        onChange={(e) => setNote(e.target.value)}
        placeholder="e.g. Called on Tuesday, will come on Sunday with her husband."
      />
      {changed && (
        <div className="mt-2 flex justify-end gap-2">
          <SecondaryButton size="sm" onClick={() => setNote(item.note ?? '')}>
            Undo
          </SecondaryButton>
          <button type="button" onClick={() => onSave(note.trim())} className="btn-main inline-flex h-9 items-center rounded-full px-4 text-sm font-semibold">
            Save notes
          </button>
        </div>
      )}
    </div>
  );
};

const FollowUpsPage = ({ kind }: { kind: Kind }) => {
  const app = useApp() as unknown as AppSlice;
  const canEdit = can(app.currentRoles, kind.perm);
  const items = [...(app[kind.list] ?? [])].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const wide = useWide();
  const [tab, setTab] = useState<string>('open');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<FollowUp | null>(null);

  const q = query.trim().toLowerCase();
  const waiting = items.filter((f) => kind.open.includes(f.status));
  const inTab = (f: FollowUp) => (tab === 'open' ? kind.open.includes(f.status) : tab === 'all' ? true : f.status === tab);
  const shown = items.filter(
    (f) => inTab(f) && (!q || [f.name, f.email, f.phone, kind.summary(f), f.message, f.note].some((v) => v?.toLowerCase().includes(q))),
  );
  const open = items.find((f) => f.id === openId) ?? null;
  const closed = kind.statuses.filter((s) => !kind.open.includes(s));

  const download = () =>
    downloadCsv(`${kind.csv}-${new Date().toISOString().slice(0, 10)}.csv`, [
      ['Name', 'Phone', 'Email', 'Status', 'Received', ...kind.details(items[0] ?? ({} as FollowUp)).map(([k]) => k), ...(kind.list === 'disciples' ? ['Stage'] : []), 'Notes'],
      ...items.map((f) => [
        f.name,
        f.phone ?? '',
        f.email ?? '',
        f.status,
        f.submittedAt,
        ...kind.details(f).map(([, v]) => v ?? ''),
        ...(kind.list === 'disciples' ? [f.currentStage ?? ''] : []),
        f.note ?? '',
      ]),
    ]);

  const reader = (f: FollowUp) => {
    const first = f.name.split(' ')[0] ?? f.name;
    return (
      <div className="space-y-7">
        <div className="flex items-start gap-4">
          <Avatar name={f.name} size={48} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-kfm-navy-ink">{f.name}</p>
            {f.email && <p className="mt-0.5 break-all text-sm text-slate-500">{f.email}</p>}
            {f.phone && <p className="text-sm text-slate-500">{f.phone}</p>}
          </div>
          <div className="shrink-0 text-right">
            <StatusPill tone={TONE[f.status] ?? 'neutral'}>{f.status}</StatusPill>
            <p className="mt-1.5 text-[13px] text-slate-400">{fmtDate(f.submittedAt)}</p>
          </div>
        </div>

        <dl className="space-y-4">
          {kind.details(f)
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-400">{k}</dt>
                <dd className="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-slate-700">{v}</dd>
              </div>
            ))}
        </dl>

        {(f.phone || f.email) && (
          <div className="grid gap-2.5 sm:grid-cols-3">
            {f.phone && (
              <a href={`tel:${f.phone.replace(/\s/g, '')}`} className={linkCls}>
                <Phone className="h-4 w-4" /> Call
              </a>
            )}
            {f.phone && (
              <a href={`https://wa.me/${waNumber(f.phone)}?text=${encodeURIComponent(kind.hello(first))}`} target="_blank" rel="noreferrer" className={linkCls}>
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            )}
            {f.email && (
              <a href={`mailto:${f.email}`} className={linkCls}>
                <Mail className="h-4 w-4" /> Email
              </a>
            )}
          </div>
        )}

        {canEdit ? (
          <>
            {kind.list === 'disciples' && (
              <div>
                <label htmlFor={`stage-${f.id}`} className="text-[13px] font-semibold text-kfm-navy-ink">
                  Stage on the growth pathway
                </label>
                <select
                  id={`stage-${f.id}`}
                  className={cx(fieldCls, 'mt-2')}
                  value={f.currentStage}
                  onChange={(e) => app.updateFollowUp(kind.list, f.id, { currentStage: e.target.value })}
                >
                  {DISCIPLE_STAGES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <p className="text-[13px] font-semibold text-kfm-navy-ink">Status</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {kind.statuses.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={f.status === s}
                    onClick={() => f.status !== s && app.updateFollowUp(kind.list, f.id, { status: s })}
                    className={cx(
                      'h-10 rounded-full px-4 text-sm font-semibold transition-colors',
                      f.status === s ? 'bg-kfm-navy-ink text-white' : 'bg-white text-kfm-navy-ink ring-1 ring-slate-200 hover:ring-kfm-navy-ink',
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {f.handledBy && <p className="mt-2 text-[13px] text-slate-400">Last changed by {f.handledBy}</p>}
            </div>

            <Notes item={f} onSave={(note) => app.updateFollowUp(kind.list, f.id, { note })} />

            <div className="flex border-t border-slate-100 pt-4">
              <SecondaryButton size="sm" Icon={Trash2} onClick={() => setToDelete(f)} className="ml-auto ring-0 hover:!text-kfm-rose-hover">
                Delete
              </SecondaryButton>
            </div>
          </>
        ) : (
          <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500">You can read this list. The {kind.eyebrow} follows these people up.</p>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={kind.eyebrow}
        title={kind.title}
        intro={kind.intro(waiting.length)}
        actions={
          items.length > 0 && !kind.confidential ? (
            <SecondaryButton Icon={Download} onClick={download}>
              Download list
            </SecondaryButton>
          ) : undefined
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <Panel {...rise(1)} bodyClassName="p-0">
          <div className="space-y-3 border-b border-slate-100 p-4">
            <SegmentedTabs
              label="Show"
              value={tab}
              onChange={(v) => {
                setTab(v);
                setOpenId(null);
              }}
              className="w-full [&>button]:flex-1 [&>button]:justify-center"
              tabs={[
                { value: 'open', label: kind.list === 'disciples' ? 'Active' : 'To follow up', count: waiting.length },
                ...(closed.length === 1 ? [{ value: closed[0]!, label: closed[0]! }] : []),
                { value: 'all', label: 'All', count: items.length },
              ]}
            />
            <div className="[&>label]:w-full">
              <SearchField value={query} onChange={setQuery} placeholder="Search by name, phone or note" />
            </div>
          </div>

          {shown.length === 0 ? (
            <EmptyState Icon={q ? Inbox : kind.Icon} title={q ? 'Nobody matches your search' : tab === 'open' ? 'Nobody waiting' : 'Nothing here yet'}>
              {!q && tab === 'open' ? 'New forms from the website will appear here.' : undefined}
            </EmptyState>
          ) : (
            <ul className="max-h-[70vh] divide-y divide-slate-100 overflow-y-auto">
              {shown.map((f) => {
                const isNew = kind.open[0] === f.status && f.status !== 'Active';
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(f.id)}
                      className={cx('flex w-full gap-3 px-4 py-4 text-left transition-colors', openId === f.id ? 'bg-kfm-blue-mist/70' : 'hover:bg-slate-50')}
                    >
                      <span className="mt-1.5 w-2 shrink-0">{isNew && <span className="block h-2 w-2 rounded-full bg-kfm-blue" aria-label="New" />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className={cx('truncate text-kfm-navy-ink', isNew ? 'font-bold' : 'font-semibold')}>{f.name}</span>
                          <span className="shrink-0 text-xs text-slate-400">{timeAgo(f.submittedAt)}</span>
                        </span>
                        <span className="mt-0.5 block truncate text-sm text-slate-600">{kind.summary(f)}</span>
                        <span className="mt-1.5 block">
                          <StatusPill tone={TONE[f.status] ?? 'neutral'}>{f.status}</StatusPill>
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
            {open ? (
              reader(open)
            ) : (
              <EmptyState Icon={kind.Icon} title="Choose someone">
                Pick a name on the left to see the details and follow them up.
              </EmptyState>
            )}
          </Panel>
        )}
      </div>

      {!wide && (
        <Sheet open={!!open} onClose={() => setOpenId(null)} title={kind.title}>
          {open && reader(open)}
        </Sheet>
      )}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={() => {
          if (!toDelete) return;
          app.deleteFollowUp(kind.list, toDelete.id);
          setOpenId(null);
        }}
        title="Delete this?"
      >
        {toDelete?.name} will be removed from the list for everyone. To keep a record, change the status instead.
      </ConfirmDialog>
    </div>
  );
};

export const PrayerRequestsPage = () => <FollowUpsPage kind={KINDS.prayerRequests} />;
export const NewcomersPage = () => <FollowUpsPage kind={KINDS.newcomers} />;
export const DisciplesPage = () => <FollowUpsPage kind={KINDS.disciples} />;
export const PartnersPage = () => <FollowUpsPage kind={KINDS.partners} />;
