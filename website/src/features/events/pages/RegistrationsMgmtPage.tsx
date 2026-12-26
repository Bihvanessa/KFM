import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, ClipboardCheck, Download, MessageCircle, Phone, Ticket, Trash2, UserPlus, Users, type LucideIcon } from 'lucide-react';
import { can, type ChurchEvent, type EventRegistration, type Role } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { EmptyState, Field, fieldCls, PageHeader, Panel, SegmentedTabs, StatCard, StatusPill, rise } from '@/features/dashboard/ui/kit';
import { downloadCsv, fmtDate, timeAgo, todayIso } from '@/features/dashboard/ui/format';
import { ConfirmDialog, IconButton, PrimaryButton, SearchField, SecondaryButton, Sheet } from '@/features/dashboard/ui/overlays';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

interface AppSlice {
  currentRole: Role;
  currentRoles: Role[];
  events: ChurchEvent[];
  eventRegistrations: EventRegistration[];
  addRegistration: (r: { eventId: string; name: string; phone: string; email: string; tickets: number }) => Promise<unknown>;
  setCheckedIn: (id: string, checkedIn: boolean) => Promise<unknown>;
  removeRegistration: (id: string) => Promise<unknown>;
}

/** Cameroon numbers are often written without the country code; WhatsApp needs it. */
const whatsApp = (phone: string) => {
  let d = phone.replace(/\D/g, '');
  if (d.length === 9 && d.startsWith('6')) d = `237${d}`;
  return `https://wa.me/${d}`;
};

/** Round link that looks like the icon buttons (call, WhatsApp). */
const IconLink = ({ href, label, Icon, external }: { href: string; label: string; Icon: LucideIcon; external?: boolean }) => (
  <a
    href={href}
    title={label}
    aria-label={label}
    {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-kfm-navy-ink"
  >
    <Icon className="h-[18px] w-[18px]" />
  </a>
);

const MiniDate = ({ date }: { date: string }) => {
  const [y, m, d] = date.split('-').map(Number);
  const day = new Date(y!, (m ?? 1) - 1, d ?? 1);
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-kfm-blue-mist text-center leading-none text-kfm-navy-ink">
      <span>
        <span className="block font-display text-lg">{day.getDate()}</span>
        <span className="block text-[9.5px] font-bold uppercase tracking-[0.12em] text-kfm-blue">{day.toLocaleDateString('en-GB', { month: 'short' })}</span>
      </span>
    </span>
  );
};

type Show = 'all' | 'waiting' | 'arrived';
const newPerson = () => ({ name: '', phone: '', email: '', tickets: '1' });

/** Secretariat: the people who registered for each event, ticked in at the door. The Lead Pastor can read it. */
export const RegistrationsMgmtPage = () => {
  const app = useApp() as unknown as AppSlice;
  const canManage = can(app.currentRoles, 'registrations.manage');
  const today = todayIso();
  const [params, setParams] = useSearchParams();

  const lists = useMemo(() => {
    // Cancelled events stay here so the office can still reach everyone who registered
    const live = app.events.filter((e) => e.status === 'published' || e.status === 'cancelled');
    return {
      upcoming: live.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)),
      past: live.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date)),
    };
  }, [app.events, today]);

  const wanted = params.get('event');
  const [when, setWhen] = useState<'upcoming' | 'past'>(() => (lists.past.some((e) => e.id === wanted) ? 'past' : 'upcoming'));
  const event = [...lists.upcoming, ...lists.past].find((e) => e.id === wanted) ?? lists[when][0] ?? lists.upcoming[0] ?? lists.past[0];
  const choose = (id: string) => setParams({ event: id }, { replace: true });

  const [show, setShow] = useState<Show>('all');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState<ReturnType<typeof newPerson> | null>(null);
  const [toRemove, setToRemove] = useState<EventRegistration | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const people = useMemo(
    () => (event ? app.eventRegistrations.filter((r) => r.eventId === event.id).sort((a, b) => a.name.localeCompare(b.name)) : []),
    [app.eventRegistrations, event],
  );
  const arrived = people.filter((r) => r.checkedInAt);
  const seatsArrived = arrived.reduce((n, r) => n + r.tickets, 0);
  const countFor = (id: string) => app.eventRegistrations.filter((r) => r.eventId === id).length;

  const q = query.trim().toLowerCase();
  const shown = people.filter(
    (r) =>
      (show === 'all' || (show === 'arrived') === !!r.checkedInAt) &&
      (!q || [r.name, r.phone, r.email].some((v) => v?.toLowerCase().includes(q))),
  );

  const toggle = async (r: EventRegistration) => {
    setBusy(r.id);
    await app.setCheckedIn(r.id, !r.checkedInAt);
    setBusy(null);
  };

  const exportList = () =>
    event &&
    downloadCsv(`${event.title.replace(/[^\w]+/g, '-')}-${event.date}-registrations.csv`, [
      ['Name', 'Phone', 'Email', 'Seats', 'Registered on', 'Arrived', 'Added by'],
      ...people.map((r) => [r.name, r.phone ?? '', r.email, r.tickets, r.registeredAt, r.checkedInAt ?? '', r.addedBy || 'Website']),
    ]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!adding || !event) return;
    const res = await app.addRegistration({ eventId: event.id, name: adding.name, phone: adding.phone, email: adding.email, tickets: Number(adding.tickets) || 1 });
    if (res) setAdding(null);
  };

  const stats = event
    ? [
        {
          label: 'Seats taken',
          value: event.registeredCount,
          hint: event.maxCapacity ? `Of ${event.maxCapacity} · ${Math.max(0, event.maxCapacity - event.registeredCount)} left` : 'No seat limit',
          Icon: Ticket,
        },
        { label: 'Registrations', value: people.length, hint: `${people.filter((r) => r.addedBy).length} added by the office`, Icon: Users },
        { label: 'Arrived', value: arrived.length, hint: `${seatsArrived} of ${event.registeredCount} seats at the door`, Icon: ClipboardCheck },
      ]
    : [];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={canManage ? 'Secretariat' : "Lead Pastor's view"}
        title="Event Registrations"
        intro={
          canManage
            ? 'Everyone who registered for an event. Call or WhatsApp them, add people who register by phone, and tick them in at the door.'
            : 'Who has registered for each event and who has arrived. The Secretariat looks after this list.'
        }
        actions={
          event && (
            <>
              <SecondaryButton Icon={Download} onClick={exportList} disabled={people.length === 0}>
                Download list
              </SecondaryButton>
              {canManage && event.status !== 'cancelled' && (
                <PrimaryButton Icon={UserPlus} onClick={() => setAdding(newPerson())}>
                  Add someone
                </PrimaryButton>
              )}
            </>
          )
        }
      />

      {!event ? (
        <Panel {...rise(1)}>
          <EmptyState Icon={Ticket} title="No events on the website yet">
            When the Media Team publishes an event, the people who register for it appear here.
          </EmptyState>
        </Panel>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((s, i) => (
              <StatCard key={s.label} stat={s} index={i + 1} />
            ))}
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
            {/* Which event */}
            <Panel {...rise(4)} bodyClassName="p-0" className="self-start">
              <div className="border-b border-slate-100 p-4">
                <SegmentedTabs
                  label="Which events"
                  value={when}
                  onChange={(v) => {
                    setWhen(v);
                    const first = lists[v][0];
                    if (first) choose(first.id);
                  }}
                  tabs={[
                    { value: 'upcoming', label: 'Upcoming', count: lists.upcoming.length },
                    { value: 'past', label: 'Past', count: lists.past.length },
                  ]}
                />
              </div>
              {lists[when].length === 0 ? (
                <p className="p-6 text-center text-sm text-slate-500">{when === 'upcoming' ? 'No upcoming events.' : 'No past events.'}</p>
              ) : (
                <ul className="max-h-[28rem] overflow-y-auto p-2 lg:max-h-[36rem]">
                  {lists[when].map((e) => {
                    const on = e.id === event.id;
                    return (
                      <li key={e.id}>
                        <button
                          type="button"
                          onClick={() => choose(e.id)}
                          aria-pressed={on}
                          className={cx('flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-colors', on ? 'bg-kfm-ice/70 ring-1 ring-kfm-blue/30' : 'hover:bg-slate-50')}
                        >
                          <MiniDate date={e.date} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-kfm-navy-ink">{e.title}</span>
                            {e.status === 'cancelled' && <span className="block text-xs font-semibold text-kfm-rose-hover">Cancelled</span>}
                            <span className="block text-xs text-slate-500">
                              {countFor(e.id)} registered · {e.registeredCount}
                              {e.maxCapacity ? ` / ${e.maxCapacity}` : ''} seats
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>

            {/* The people */}
            <Panel {...rise(5)} bodyClassName="p-0">
              <div className="border-b border-slate-100 p-5">
                <p className="font-display text-2xl leading-tight text-kfm-navy-ink">{event.title}</p>
                {event.status === 'cancelled' && (
                  <p className="mt-3 rounded-2xl bg-kfm-rose-soft px-4 py-3 text-sm font-semibold text-kfm-rose-hover">
                    This event was cancelled by the Media Team.{people.length ? ' Please let everyone below know by call or WhatsApp.' : ''}
                  </p>
                )}
                <p className="mt-1 text-sm text-slate-500">
                  {fmtDate(event.date)}
                  {event.time && ` · ${event.time}`}
                  {event.location && ` · ${event.location}`}
                </p>
                {event.maxCapacity ? (
                  <div className="mt-4 flex max-w-md items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-kfm-navy-ink transition-all duration-700" style={{ width: `${Math.min(100, (event.registeredCount / event.maxCapacity) * 100)}%` }} />
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-slate-500">
                      {event.registeredCount} / {event.maxCapacity} seats
                    </span>
                  </div>
                ) : null}
                <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <SegmentedTabs
                    label="Who to show"
                    value={show}
                    onChange={setShow}
                    tabs={[
                      { value: 'all', label: 'Everyone', count: people.length },
                      { value: 'waiting', label: 'Not arrived', count: people.length - arrived.length },
                      { value: 'arrived', label: 'Arrived', count: arrived.length },
                    ]}
                  />
                  <SearchField value={query} onChange={setQuery} placeholder="Search name or number" />
                </div>
              </div>

              {shown.length === 0 ? (
                <EmptyState Icon={Users} title={q ? 'Nobody matches your search' : people.length === 0 ? 'Nobody has registered yet' : show === 'arrived' ? 'Nobody has arrived yet' : 'Everyone has arrived'}>
                  {people.length === 0 && !q ? 'People who register on the website, or who you add by hand, appear here.' : undefined}
                </EmptyState>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {shown.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-5">
                      <div className="min-w-0 flex-1 basis-56">
                        <p className="flex flex-wrap items-center gap-2 font-semibold text-kfm-navy-ink">
                          {r.name}
                          <StatusPill tone="blue">
                            {r.tickets} seat{r.tickets === 1 ? '' : 's'}
                          </StatusPill>
                        </p>
                        <p className="mt-0.5 truncate text-[13px] text-slate-500">
                          {[r.phone, r.email].filter(Boolean).join(' · ')}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {r.addedBy ? `Added by ${r.addedBy}` : 'Registered on the website'} · {timeAgo(r.registeredAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {r.phone && <IconLink href={`tel:${r.phone.replace(/\s/g, '')}`} label={`Call ${r.name}`} Icon={Phone} />}
                        {r.phone && <IconLink href={whatsApp(r.phone)} label={`WhatsApp ${r.name}`} Icon={MessageCircle} external />}
                        {canManage && <IconButton Icon={Trash2} tone="danger" label={`Remove ${r.name}`} onClick={() => setToRemove(r)} />}
                        {canManage ? (
                          <button
                            type="button"
                            onClick={() => toggle(r)}
                            disabled={busy === r.id}
                            aria-pressed={!!r.checkedInAt}
                            className={cx(
                              'ml-1 inline-flex h-10 w-[8.75rem] items-center justify-center gap-2 rounded-full px-4 text-[13px] font-semibold transition-all active:scale-[.97] disabled:opacity-60',
                              r.checkedInAt ? 'bg-kfm-navy-ink text-white' : 'bg-white text-kfm-navy-ink ring-1 ring-slate-200 hover:ring-kfm-navy-ink',
                            )}
                          >
                            <Check className="h-4 w-4" />
                            {r.checkedInAt ? 'Arrived' : 'Mark arrived'}
                          </button>
                        ) : (
                          r.checkedInAt && <StatusPill tone="green">Arrived</StatusPill>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </>
      )}

      {/* ── Add someone who registered by phone or at the door ── */}
      <Sheet
        open={!!adding}
        onClose={() => setAdding(null)}
        title="Add someone"
        intro={event ? `For ${event.title}, ${fmtDate(event.date)}. For people who register by phone or at the door.` : undefined}
        footer={
          <PrimaryButton type="submit" form="reg-form" Icon={UserPlus} disabled={!adding?.name.trim() || !(adding.phone.trim() || adding.email.trim())}>
            Add to the list
          </PrimaryButton>
        }
      >
        {adding && (
          <form id="reg-form" onSubmit={submit} className="space-y-5">
            <Field label="Full name" htmlFor="r-name">
              <input id="r-name" required className={fieldCls} value={adding.name} onChange={(e) => setAdding({ ...adding, name: e.target.value })} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Phone" htmlFor="r-phone">
                <input id="r-phone" type="tel" inputMode="tel" className={fieldCls} value={adding.phone} onChange={(e) => setAdding({ ...adding, phone: e.target.value })} placeholder="6XX XXX XXX" />
              </Field>
              <Field label="Email" hint="optional" htmlFor="r-email">
                <input id="r-email" type="email" className={fieldCls} value={adding.email} onChange={(e) => setAdding({ ...adding, email: e.target.value })} />
              </Field>
            </div>
            <Field label="Seats" htmlFor="r-seats">
              <input id="r-seats" type="number" min={1} max={50} inputMode="numeric" className={fieldCls} value={adding.tickets} onChange={(e) => setAdding({ ...adding, tickets: e.target.value })} />
            </Field>
            <p className="text-sm text-slate-500">A phone number or an email is needed, so the person can be reached about the event.</p>
          </form>
        )}
      </Sheet>

      <ConfirmDialog open={!!toRemove} onClose={() => setToRemove(null)} onConfirm={() => toRemove && app.removeRegistration(toRemove.id)} title="Remove this registration?" confirmLabel="Remove">
        {toRemove?.name} will be taken off the list for "{event?.title}" and {toRemove?.tickets === 1 ? 'the seat becomes' : `the ${toRemove?.tickets} seats become`} free for someone else.
      </ConfirmDialog>
    </div>
  );
};
