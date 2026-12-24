import { useMemo, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Globe2,
  MapPin,
  Pencil,
  Plus,
  Send,
  Ticket,
  Trash2,
  Undo2,
  Users,
} from 'lucide-react';
import { can, type ChurchEvent, type EventRegistration, type PublishStatus, type Role } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { EmptyState, Field, fieldCls, PageHeader, Panel, SegmentedTabs, StatCard, StatusPill, rise } from '@/features/dashboard/ui/kit';
import { downloadCsv, fmtDate, PUBLISH_STATUS, timeAgo, to12h, to24h, todayIso } from '@/features/dashboard/ui/format';
import { ConfirmDialog, IconButton, PhotoPicker, PrimaryButton, SearchField, SecondaryButton, Sheet, Toggle } from '@/features/dashboard/ui/overlays';

const CATEGORIES = ['Worship Service', 'Special', 'Conference', 'Bible Study', 'Prayer Meeting', 'Fellowship', 'Outreach'];

type EventForm = Omit<ChurchEvent, 'id' | 'registeredCount' | 'status'> & { id?: string; status?: PublishStatus; time24: string };
const newEvent = (): EventForm => ({
  title: '',
  date: todayIso(),
  time: '',
  time24: '18:00',
  location: '',
  isOnline: false,
  meetingLink: '',
  description: '',
  category: CATEGORIES[0],
  maxCapacity: 200,
  banner: '',
});

interface AppSlice {
  currentRole: Role;
  events: ChurchEvent[];
  eventRegistrations: EventRegistration[];
  addEvent: (e: Partial<ChurchEvent>) => void;
  updateEvent: (id: string, e: Partial<ChurchEvent>) => void;
  deleteEvent: (id: string) => void;
  setEventStatus: (id: string, s: PublishStatus, note?: string) => void;
}

/** Big date tile: "31 / DEC". */
const DateTile = ({ date }: { date: string }) => {
  const [y, mo, day] = date.split('-').map(Number);
  const d = new Date(y!, (mo ?? 1) - 1, day ?? 1); // local date, no timezone shift
  return (
    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-kfm-blue-mist text-center text-kfm-navy-ink sm:h-16 sm:w-16">
      <div>
        <p className="font-display text-2xl leading-none">{d.getDate()}</p>
        <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-kfm-blue">{d.toLocaleDateString('en-GB', { month: 'short' })}</p>
      </div>
    </div>
  );
};

/** Secretariat: church events on the website, their registrations, and the Lead Pastor's approval. */
export const EventsMgmtPage = () => {
  const app = useApp() as unknown as AppSlice;
  const { events, eventRegistrations, currentRole } = app;
  const canEdit = can(currentRole, 'events.manage');
  const canApprove = can(currentRole, 'content.approve');
  const today = todayIso();

  const [tab, setTab] = useState<'upcoming' | 'pending' | 'draft' | 'past'>(canApprove && !canEdit ? 'pending' : 'upcoming');
  const [query, setQuery] = useState('');
  const [form, setForm] = useState<EventForm | null>(null);
  const [regsFor, setRegsFor] = useState<ChurchEvent | null>(null);
  const [toDelete, setToDelete] = useState<ChurchEvent | null>(null);
  const [sendBack, setSendBack] = useState<{ id: string; title: string; note: string } | null>(null);

  const groups = useMemo(() => {
    const byDate = (a: ChurchEvent, b: ChurchEvent) => a.date.localeCompare(b.date);
    return {
      upcoming: events.filter((e) => e.status === 'published' && e.date >= today).sort(byDate),
      pending: events.filter((e) => e.status === 'pending').sort(byDate),
      draft: events.filter((e) => e.status === 'draft').sort(byDate),
      past: events.filter((e) => e.status === 'published' && e.date < today).sort((a, b) => b.date.localeCompare(a.date)),
    };
  }, [events, today]);

  const q = query.trim().toLowerCase();
  const shown = groups[tab].filter((e) => !q || [e.title, e.location, e.category].some((v) => v?.toLowerCase().includes(q)));
  const seats = groups.upcoming.reduce((n, e) => n + e.registeredCount, 0);
  const next = groups.upcoming[0];

  const regs = regsFor ? eventRegistrations.filter((r) => r.eventId === regsFor.id) : [];

  /* ── Saving ── */
  const save = (status: PublishStatus) => {
    if (!form) return;
    const { id, time24, status: _old, ...rest } = form;
    const data = { ...rest, time: time24 ? to12h(time24) : '', meetingLink: rest.isOnline ? rest.meetingLink : '' };
    if (id) {
      app.updateEvent(id, data);
      if (status !== form.status) app.setEventStatus(id, status);
    } else {
      app.addEvent({ ...data, status });
    }
    setForm(null);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    save(form?.status === 'published' ? 'published' : 'pending');
  };

  const exportList = (ev: ChurchEvent) =>
    downloadCsv(`${ev.title.replace(/[^\w]+/g, '-')}-registrations.csv`, [
      ['Name', 'Phone', 'Email', 'Seats', 'Registered on'],
      ...eventRegistrations.filter((r) => r.eventId === ev.id).map((r) => [r.name, r.phone ?? '', r.email, r.tickets, r.registeredAt]),
    ]);

  const stats = [
    { label: 'Upcoming events', value: groups.upcoming.length, hint: next ? `Next: ${next.title}` : 'Nothing planned yet', Icon: CalendarDays },
    { label: 'Seats registered', value: seats, hint: 'For upcoming events', Icon: Ticket },
    {
      label: 'Waiting for approval',
      value: groups.pending.length,
      hint: canApprove ? 'Need your review' : 'With the Lead Pastor',
      Icon: Clock3,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={canEdit ? 'Secretariat' : "Lead Pastor's review"}
        title="Events"
        intro={
          canEdit
            ? 'Church events on the website and who has registered. The Lead Pastor approves new events before they go up.'
            : 'Events from the Secretariat wait here for your approval before they appear on the website.'
        }
        actions={
          canEdit && (
            <PrimaryButton Icon={Plus} onClick={() => setForm(newEvent())}>
              Add event
            </PrimaryButton>
          )
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s, i) => (
          <StatCard key={s.label} stat={s} index={i + 1} />
        ))}
      </div>

      <Panel {...rise(4)} bodyClassName="p-0">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="overflow-x-auto">
            <SegmentedTabs
              label="Which events"
              value={tab}
              onChange={setTab}
              tabs={[
                { value: 'upcoming', label: 'Upcoming', count: groups.upcoming.length },
                { value: 'pending', label: 'Waiting', count: groups.pending.length },
                { value: 'draft', label: 'Drafts', count: groups.draft.length },
                { value: 'past', label: 'Past', count: groups.past.length },
              ]}
            />
          </div>
          <SearchField value={query} onChange={setQuery} placeholder="Search events" />
        </div>

        {shown.length === 0 ? (
          <EmptyState
            Icon={CalendarDays}
            title={q ? 'No events match your search' : tab === 'pending' ? 'Nothing waiting for approval' : tab === 'draft' ? 'No drafts' : tab === 'past' ? 'No past events' : 'No upcoming events'}
            action={
              canEdit && !q && tab === 'upcoming' ? (
                <PrimaryButton Icon={Plus} onClick={() => setForm(newEvent())}>
                  Add event
                </PrimaryButton>
              ) : undefined
            }
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map((e) => {
              const full = e.maxCapacity ? Math.min(100, Math.round((e.registeredCount / e.maxCapacity) * 100)) : 0;
              const status = PUBLISH_STATUS[e.status];
              return (
                <li key={e.id} className="flex flex-col gap-4 px-4 py-5 sm:p-5 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 gap-4">
                    <DateTile date={e.date} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-kfm-navy-ink">{e.title}</p>
                        {e.status !== 'published' && (
                          <StatusPill tone={status.tone} dot>
                            {status.label}
                          </StatusPill>
                        )}
                        {e.category && <StatusPill tone="blue">{e.category}</StatusPill>}
                      </div>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                        <span>
                          {fmtDate(e.date)}
                          {e.time && ` · ${e.time}`}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          {e.isOnline ? <Globe2 className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                          {e.location}
                        </span>
                      </p>
                      {e.maxCapacity ? (
                        <div className="mt-3 flex max-w-sm items-center gap-3">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-kfm-navy-ink transition-all duration-700" style={{ width: `${full}%` }} />
                          </div>
                          <span className="shrink-0 text-xs font-semibold text-slate-500">
                            {e.registeredCount} / {e.maxCapacity} seats
                          </span>
                        </div>
                      ) : null}
                      {e.reviewNote && e.status === 'draft' && (
                        <p className="mt-3 rounded-xl bg-[#FBF3E2] px-3 py-2 text-[13px] text-[#7A560C]">
                          <span className="font-semibold">Lead Pastor's note:</span> {e.reviewNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-20 lg:pl-0">
                    {canApprove && e.status === 'pending' && (
                      <>
                        <SecondaryButton size="sm" Icon={Undo2} onClick={() => setSendBack({ id: e.id, title: e.title, note: '' })}>
                          Send back
                        </SecondaryButton>
                        <PrimaryButton size="sm" Icon={CheckCircle2} onClick={() => app.setEventStatus(e.id, 'published')}>
                          Approve
                        </PrimaryButton>
                      </>
                    )}
                    {canEdit && e.status === 'draft' && (
                      <SecondaryButton size="sm" Icon={Send} onClick={() => app.setEventStatus(e.id, 'pending')}>
                        Send for approval
                      </SecondaryButton>
                    )}
                    {e.status === 'published' && (
                      <SecondaryButton size="sm" Icon={Users} onClick={() => setRegsFor(e)}>
                        Registrations
                      </SecondaryButton>
                    )}
                    {canEdit && (
                      <>
                        <IconButton Icon={Pencil} label={`Edit ${e.title}`} onClick={() => setForm({ ...e, time24: to24h(e.time) })} />
                        <IconButton Icon={Trash2} tone="danger" label={`Delete ${e.title}`} onClick={() => setToDelete(e)} />
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      {/* ── Add / edit event ── */}
      <Sheet
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.id ? 'Edit event' : 'Add an event'}
        intro={form?.status === 'published' ? 'This event is on the website. Your changes show straight away.' : 'Send it for approval when it is ready.'}
        wide
        footer={
          form?.status === 'published' ? (
            <PrimaryButton type="submit" form="event-form">
              Save changes
            </PrimaryButton>
          ) : (
            <>
              <SecondaryButton onClick={() => save('draft')} disabled={!form?.title.trim()}>
                Save as draft
              </SecondaryButton>
              <PrimaryButton type="submit" form="event-form" Icon={Send}>
                Send for approval
              </PrimaryButton>
            </>
          )
        }
      >
        {form && (
          <form id="event-form" onSubmit={submit} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
            <div className="min-w-0 space-y-5">
              <Field label="Event name" htmlFor="e-title">
                <input id="e-title" required className={fieldCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Church Fellowship Day" />
              </Field>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 [&>*]:min-w-0">
                <Field label="Date" htmlFor="e-date">
                  <input id="e-date" type="date" required className={`${fieldCls} min-w-0`} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </Field>
                <Field label="Starts" hint="optional" htmlFor="e-time">
                  <input id="e-time" type="time" className={`${fieldCls} min-w-0`} value={form.time24} onChange={(e) => setForm({ ...form, time24: e.target.value })} />
                </Field>
              </div>
              <div>
                <Field label="Type of event" htmlFor="e-cat">
                  <select id="e-cat" className={fieldCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <Toggle checked={form.isOnline} onChange={(v) => setForm({ ...form, isOnline: v })} label="This event is online" hint="People join from home with a link." />
              {form.isOnline ? (
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Shown as" htmlFor="e-loc">
                    <input id="e-loc" required className={fieldCls} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. YouTube Live" />
                  </Field>
                  <Field label="Link to join" htmlFor="e-link">
                    <input id="e-link" type="url" required className={fieldCls} value={form.meetingLink ?? ''} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} placeholder="https://…" />
                  </Field>
                </div>
              ) : (
                <Field label="Place" htmlFor="e-loc">
                  <input id="e-loc" required className={fieldCls} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. KFM Main Sanctuary, Mbankolo" />
                </Field>
              )}
              <Field label="Seats available" hint="leave empty for no limit" htmlFor="e-cap">
                <input
                  id="e-cap"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  className={fieldCls}
                  value={form.maxCapacity ?? ''}
                  onChange={(e) => setForm({ ...form, maxCapacity: e.target.value ? Number(e.target.value) : undefined })}
                />
              </Field>
              <Field label="About the event" htmlFor="e-desc">
                <textarea id="e-desc" rows={5} required className={fieldCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What happens, who it is for, what to bring, contact numbers…" />
              </Field>
            </div>
            <Field label="Poster or photo" hint="optional">
              <PhotoPicker purpose="events" value={form.banner ?? ''} onChange={(src) => setForm({ ...form, banner: src })} aspect="aspect-[4/5]" />
            </Field>
          </form>
        )}
      </Sheet>

      {/* ── Who registered ── */}
      <Sheet
        open={!!regsFor}
        onClose={() => setRegsFor(null)}
        title="Registrations"
        intro={regsFor ? `${regsFor.title} · ${fmtDate(regsFor.date)} · ${regsFor.registeredCount} seats taken` : undefined}
        footer={
          regs.length > 0 &&
          regsFor && (
            <PrimaryButton Icon={Download} onClick={() => exportList(regsFor)}>
              Download list (Excel)
            </PrimaryButton>
          )
        }
      >
        {regs.length === 0 ? (
          <EmptyState Icon={Users} title="No online registrations yet">
            People who register on the website will appear here.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {regs.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 py-4 first:pt-0">
                <div className="min-w-0">
                  <p className="font-semibold text-kfm-navy-ink">{r.name}</p>
                  <p className="mt-0.5 truncate text-sm text-slate-500">
                    {r.phone ? (
                      <a href={`tel:${r.phone.replace(/\s/g, '')}`} className="hover:text-kfm-navy-ink">
                        {r.phone}
                      </a>
                    ) : (
                      r.email
                    )}{' '}
                    · {timeAgo(r.registeredAt)}
                  </p>
                </div>
                <StatusPill tone="blue">
                  {r.tickets} seat{r.tickets === 1 ? '' : 's'}
                </StatusPill>
              </li>
            ))}
          </ul>
        )}
      </Sheet>

      {/* ── Lead Pastor sends back ── */}
      <Sheet
        open={!!sendBack}
        onClose={() => setSendBack(null)}
        title="Send back to the Secretariat"
        intro={sendBack ? `"${sendBack.title}" will move back to drafts until it is approved.` : undefined}
        footer={
          <PrimaryButton
            Icon={Undo2}
            onClick={() => {
              if (!sendBack) return;
              app.setEventStatus(sendBack.id, 'draft', sendBack.note.trim());
              setSendBack(null);
            }}
          >
            Send back
          </PrimaryButton>
        }
      >
        {sendBack && (
          <Field label="What should they change?" hint="optional" htmlFor="ev-note">
            <textarea id="ev-note" rows={4} className={fieldCls} value={sendBack.note} onChange={(e) => setSendBack({ ...sendBack, note: e.target.value })} placeholder="e.g. Please add the contact numbers" />
          </Field>
        )}
      </Sheet>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={() => toDelete && app.deleteEvent(toDelete.id)} title="Delete this event?">
        "{toDelete?.title}" will be removed from the website
        {toDelete?.registeredCount ? `, and the ${toDelete.registeredCount} people registered will no longer see it` : ''}. This can't be undone.
      </ConfirmDialog>
    </div>
  );
};
