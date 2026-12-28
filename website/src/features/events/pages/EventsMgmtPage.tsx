import { useMemo, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  Globe2,
  MapPin,
  Pencil,
  Plus,
  Send,
  Ticket,
  Trash2,
  Undo2,
  FilePen,
  Ban,
  RotateCcw,
} from 'lucide-react';
import { can, type ChurchEvent, type PublishStatus, type Role } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { EmptyState, Field, fieldCls, PageHeader, Panel, SegmentedTabs, StatCard, StatusPill, rise } from '@/features/dashboard/ui/kit';
import { fmtDate, to12h, to24h, todayIso } from '@/features/dashboard/ui/format';
import { ConfirmDialog, IconButton, PhotoPicker, PrimaryButton, SearchField, SecondaryButton, Sheet, Toggle } from '@/features/dashboard/ui/overlays';

const CATEGORIES = ['Worship Service', 'Special', 'Conference', 'Bible Study', 'Prayer Meeting', 'Fellowship', 'Outreach'];

type EventForm = Omit<ChurchEvent, 'id' | 'registeredCount' | 'status'> & { id?: string; status?: ChurchEvent['status']; time24: string };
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
  currentRoles: Role[];
  events: ChurchEvent[];
  addEvent: (e: Partial<ChurchEvent>) => void;
  updateEvent: (id: string, e: Partial<ChurchEvent>) => void;
  deleteEvent: (id: string) => void;
  setEventStatus: (id: string, s: PublishStatus | 'cancelled') => void;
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

/** On the website: published, or cancelled (still listed, marked as cancelled). */
const onSite = (e: { status?: string }) => e.status === 'published' || e.status === 'cancelled';

/** Media Team: church events on the website, published straight away. The Secretariat manages who registers. */
export const EventsMgmtPage = () => {
  const app = useApp() as unknown as AppSlice;
  const { events, currentRoles } = app;
  const canEdit = can(currentRoles, 'events.manage');
  const today = todayIso();

  const [tab, setTab] = useState<'upcoming' | 'draft' | 'past'>('upcoming');
  const [query, setQuery] = useState('');
  const [form, setForm] = useState<EventForm | null>(null);
  const [toDelete, setToDelete] = useState<ChurchEvent | null>(null);
  const [toCancel, setToCancel] = useState<ChurchEvent | null>(null);

  const groups = useMemo(() => {
    const byDate = (a: ChurchEvent, b: ChurchEvent) => a.date.localeCompare(b.date);
    return {
      // Cancelled events stay with the others (marked), so the Secretariat can still reach the people registered
      upcoming: events.filter((e) => onSite(e) && e.date >= today).sort(byDate),
      draft: events.filter((e) => !onSite(e)).sort(byDate),
      past: events.filter((e) => onSite(e) && e.date < today).sort((a, b) => b.date.localeCompare(a.date)),
    };
  }, [events, today]);

  const q = query.trim().toLowerCase();
  const shown = groups[tab].filter((e) => !q || [e.title, e.location, e.category].some((v) => v?.toLowerCase().includes(q)));
  const seats = groups.upcoming.filter((e) => e.status === 'published').reduce((n, e) => n + e.registeredCount, 0);
  const next = groups.upcoming.find((e) => e.status === 'published');

  /* ── Saving ── */
  const save = (status: PublishStatus | 'cancelled') => {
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
    save(form?.status === 'cancelled' ? 'cancelled' : 'published'); // saving a cancelled event never reopens it
  };

  const stats = [
    { label: 'Upcoming events', value: groups.upcoming.length, hint: next ? `Next: ${next.title}` : 'Nothing planned yet', Icon: CalendarDays },
    { label: 'Seats registered', value: seats, hint: 'For upcoming events', Icon: Ticket },
    { label: 'Drafts', value: groups.draft.length, hint: 'Not on the website yet', Icon: FilePen },

  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Media Team"
        title="Events"
        intro="Church events on the website and how many seats are taken. An event goes up as soon as you publish it; the Secretariat looks after the people who register."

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
            title={q ? 'No events match your search' : tab === 'draft' ? 'No drafts' : tab === 'past' ? 'No past events' : 'No upcoming events'}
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
              return (
                <li key={e.id} className="flex flex-col gap-4 px-4 py-5 sm:p-5 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 gap-4">
                    <DateTile date={e.date} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-kfm-navy-ink">{e.title}</p>
                        {e.status === 'cancelled' ? (
                          <StatusPill tone="rose" dot>
                            Cancelled
                          </StatusPill>
                        ) : (
                          e.status !== 'published' && (
                            <StatusPill tone="neutral" dot>
                              Draft
                            </StatusPill>
                          )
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

                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-20 lg:pl-0">
                    {canEdit && e.status === 'cancelled' && e.date >= today && (
                      <SecondaryButton size="sm" Icon={RotateCcw} onClick={() => app.setEventStatus(e.id, 'published')}>
                        Reopen
                      </SecondaryButton>
                    )}
                    {canEdit && !onSite(e) && (
                      <PrimaryButton size="sm" Icon={Send} onClick={() => app.setEventStatus(e.id, 'published')}>
                        Publish
                      </PrimaryButton>
                    )}
                    {/* Once people have registered it can only be cancelled, so nobody is left without word */}
                    {canEdit && e.status === 'published' && e.date >= today && !e.registeredCount && (
                      <SecondaryButton size="sm" Icon={Undo2} onClick={() => app.setEventStatus(e.id, 'draft')}>
                        Take down
                      </SecondaryButton>
                    )}
                    {canEdit && e.status === 'published' && e.date >= today && (
                      <SecondaryButton size="sm" Icon={Ban} onClick={() => setToCancel(e)}>
                        Cancel event
                      </SecondaryButton>
                    )}
                    {canEdit && (
                      <>
                        <IconButton Icon={Pencil} label={`Edit ${e.title}`} onClick={() => setForm({ ...e, time24: to24h(e.time) })} />
                        {!e.registeredCount && <IconButton Icon={Trash2} tone="danger" label={`Delete ${e.title}`} onClick={() => setToDelete(e)} />}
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
        intro={
          form?.status === 'cancelled'
            ? 'This event is cancelled. It shows as cancelled on the website and registration stays closed.'
            : form?.status === 'published'
              ? 'This event is on the website. Your changes show straight away.'
              : 'Publish puts it on the website straight away, open for registration.'
        }
        wide
        footer={
          form && onSite(form) ? (
            <PrimaryButton type="submit" form="event-form">
              Save changes
            </PrimaryButton>
          ) : (
            <>
              <SecondaryButton onClick={() => save('draft')} disabled={!form?.title.trim()}>
                Save as draft
              </SecondaryButton>
              <PrimaryButton type="submit" form="event-form" Icon={Send}>
                Publish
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
                  <input id="e-loc" required className={fieldCls} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Behind Gendarmerie, Mbankolo, Yaoundé" />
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


      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={() => toDelete && app.deleteEvent(toDelete.id)} title="Delete this event?">
        "{toDelete?.title}" will be removed from the website. This can't be undone.
      </ConfirmDialog>

      <ConfirmDialog
        open={!!toCancel}
        onClose={() => setToCancel(null)}
        onConfirm={() => toCancel && app.setEventStatus(toCancel.id, 'cancelled')}
        title="Cancel this event?"
        confirmLabel="Cancel the event"
      >
        "{toCancel?.title}" will show as cancelled on the website and registration closes.
        {toCancel?.registeredCount
          ? ` The Secretariat keeps the list of the ${toCancel.registeredCount} seat${toCancel.registeredCount === 1 ? '' : 's'} taken, so they can let everyone know.`
          : ''}{' '}
        You can reopen it later.
      </ConfirmDialog>
    </div>
  );
};
