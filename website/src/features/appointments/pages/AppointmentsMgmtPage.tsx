import { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CalendarClock,
  CheckCheck,
  Inbox,
  Lock,
  Mail,
  MessageCircle,
  NotebookPen,
  Phone,
  RotateCcw,
  X,
} from 'lucide-react';
import { APPOINTMENT_WITH, can, type Appointment, type AppointmentStatus, type Role } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Avatar, EmptyState, Field, fieldCls, PageHeader, Panel, SegmentedTabs, StatCard, StatusPill, rise, type PillTone } from '@/features/dashboard/ui/kit';
import { fmtDate, timeAgo, to12h, todayIso } from '@/features/dashboard/ui/format';
import { PrimaryButton, SearchField, SecondaryButton, Sheet } from '@/features/dashboard/ui/overlays';

type Tab = 'requests' | 'upcoming' | 'done' | 'cancelled';
const TAB_STATUS: Record<Tab, AppointmentStatus> = { requests: 'Pending', upcoming: 'Confirmed', done: 'Completed', cancelled: 'Cancelled' };
const STATUS: Record<AppointmentStatus, { label: string; tone: PillTone }> = {
  Pending: { label: 'New request', tone: 'amber' },
  Confirmed: { label: 'Confirmed', tone: 'blue' },
  Completed: { label: 'Done', tone: 'green' },
  Cancelled: { label: 'Cancelled', tone: 'neutral' },
};

/** "Morning (9:00 – 12:00)" → "10:00", a sensible default when confirming. */
const defaultTime = (slot: string) => (/afternoon/i.test(slot) ? '15:00' : '10:00');
const plusDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};
const waNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 9 ? `237${digits}` : digits;
};
const first = (name: string) => name.split(' ')[0];

/** The "I would like to meet" choice that belongs to the Lead Pastor. */
const SENIOR_PASTOR_CHOICE: string = APPOINTMENT_WITH[0];

interface AppSlice {
  currentRole: Role;
  currentRoles: Role[];
  appointments: Appointment[];
  updateAppointment: (id: string, data: Partial<Appointment>) => void;
}

type Step =
  | { kind: 'confirm'; apt: Appointment; date: string; time: string }
  | { kind: 'cancel'; apt: Appointment; reason: string }
  | { kind: 'notify'; apt: Appointment; subject: string; text: string };

/**
 * Pastoral Care: appointment requests booked from the homepage form.
 * The Lead Pastor's Office sees, read-only, only the requests made to meet the Senior Pastor:
 * Pastoral Care still confirms, changes and cancels them, and their private notes stay hidden.
 */
export const AppointmentsMgmtPage = () => {
  const app = useApp() as unknown as AppSlice;
  const canManage = can(app.currentRoles, 'appointments.manage');
  const visible = useMemo(
    () => (canManage ? app.appointments : app.appointments.filter((a) => a.meetWith === SENIOR_PASTOR_CHOICE)),
    [app.appointments, canManage],
  );
  const today = todayIso();
  const [tab, setTab] = useState<Tab>('requests');
  const [query, setQuery] = useState('');
  const [step, setStep] = useState<Step | null>(null);
  const [noteFor, setNoteFor] = useState<{ apt: Appointment; note: string } | null>(null);

  const by = useMemo(() => {
    const list = (s: AppointmentStatus) => visible.filter((a) => a.status === s);
    const when = (a: Appointment) => a.confirmedDate ?? a.preferredDate;
    return {
      requests: list('Pending').sort((a, b) => a.submittedAt.localeCompare(b.submittedAt)),
      upcoming: list('Confirmed').sort((a, b) => when(a).localeCompare(when(b)) || (a.confirmedTime ?? '').localeCompare(b.confirmedTime ?? '')),
      done: list('Completed').sort((a, b) => when(b).localeCompare(when(a))),
      cancelled: list('Cancelled').sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
    };
  }, [visible]);

  const q = query.trim().toLowerCase();
  const shown = by[tab].filter((a) => !q || [a.name, a.reason, a.meetWith, a.email, a.phone].some((v) => v?.toLowerCase().includes(q)));
  const weekEnd = plusDays(today, 7);
  const thisWeek = by.upcoming.filter((a) => (a.confirmedDate ?? '') >= today && (a.confirmedDate ?? '') <= weekEnd).length;
  const doneThisMonth = by.done.filter((a) => (a.confirmedDate ?? a.preferredDate).slice(0, 7) === today.slice(0, 7)).length;

  const stats = [
    {
      label: 'New requests',
      value: by.requests.length,
      hint: by.requests.length ? (canManage ? 'Waiting for a reply' : 'Pastoral Care will confirm') : 'All answered',
      Icon: Inbox,
    },
    { label: 'This week', value: thisWeek, hint: 'Confirmed meetings', Icon: CalendarClock },
    { label: 'Done this month', value: doneThisMonth, hint: 'Meetings held', Icon: CheckCheck },
  ];

  /* ── Actions ── */
  const confirm = () => {
    if (step?.kind !== 'confirm') return;
    const { apt, date, time } = step;
    app.updateAppointment(apt.id, { status: 'Confirmed', confirmedDate: date, confirmedTime: time, cancelReason: undefined });
    setStep({
      kind: 'notify',
      apt,
      subject: 'Your appointment at KFM Global is confirmed',
      text: `Hello ${first(apt.name)}, this is KFM Global. Your appointment with the ${apt.meetWith} (${apt.reason.toLowerCase()}) is confirmed for ${fmtDate(date)} at ${to12h(time)}, at the church. If you need to change it, simply reply to this message. God bless you.`,
    });
  };
  const cancel = () => {
    if (step?.kind !== 'cancel') return;
    const { apt, reason } = step;
    const r = reason.trim();
    app.updateAppointment(apt.id, { status: 'Cancelled', cancelReason: r || undefined });
    setStep({
      kind: 'notify',
      apt,
      subject: 'About your appointment at KFM Global',
      text: `Hello ${first(apt.name)}, this is KFM Global. We are sorry, we are not able to keep your appointment request for ${fmtDate(apt.confirmedDate ?? apt.preferredDate)}.${r ? ` ${r}` : ''} Please feel free to book another day on our website or reply to this message. God bless you.`,
    });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={canManage ? 'Pastoral Care' : "Lead Pastor's view"}
        title="Appointments"
        intro={
          canManage
            ? 'Requests to meet a pastor, booked from the website. Confirm a day and time, then let the person know.'
            : 'People who asked to meet the Senior Pastor. Pastoral Care confirms the day and time and keeps you informed here.'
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
              label="Which appointments"
              value={tab}
              onChange={setTab}
              tabs={[
                { value: 'requests', label: 'New requests', count: by.requests.length },
                { value: 'upcoming', label: 'Coming up', count: by.upcoming.length },
                { value: 'done', label: 'Done' },
                { value: 'cancelled', label: 'Cancelled' },
              ]}
            />
          </div>
          <SearchField value={query} onChange={setQuery} placeholder="Search by name or reason" />
        </div>

        {shown.length === 0 ? (
          <EmptyState
            Icon={tab === 'requests' ? Inbox : CalendarCheck}
            title={q ? 'No appointments match your search' : tab === 'requests' ? 'No new requests' : tab === 'upcoming' ? 'Nothing coming up' : `No ${tab} appointments`}
          >
            {!q && tab === 'requests'
              ? canManage
                ? 'When someone books on the website, the request appears here.'
                : 'When someone asks to meet the Senior Pastor, the request appears here.'
              : undefined}
          </EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map((a) => {
              const st = STATUS[TAB_STATUS[tab]];
              const isToday = a.status === 'Confirmed' && a.confirmedDate === today;
              const overdue = a.status === 'Confirmed' && (a.confirmedDate ?? '') < today;
              return (
                <li key={a.id} className="flex flex-col gap-4 px-4 py-5 sm:p-5 lg:flex-row lg:items-start">
                  <div className="flex min-w-0 flex-1 gap-4">
                    <Avatar name={a.name} size={44} className="hidden sm:grid" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-kfm-navy-ink">{a.name}</p>
                        {isToday ? (
                          <StatusPill tone="navy" dot>
                            Today
                          </StatusPill>
                        ) : overdue ? (
                          <StatusPill tone="amber" dot>
                            {canManage ? 'Was it held?' : 'Not marked done yet'}
                          </StatusPill>
                        ) : (
                          a.status !== 'Confirmed' && <StatusPill tone={st.tone}>{st.label}</StatusPill>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {a.reason} · with the {a.meetWith}
                      </p>

                      <div className="mt-3 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-slate-50 px-3 py-2 text-[13px] text-slate-600">
                        <CalendarCheck className="h-4 w-4 text-kfm-blue" />
                        {a.confirmedDate ? (
                          <span>
                            <strong className="font-semibold text-kfm-navy-ink">{fmtDate(a.confirmedDate)}</strong>
                            {a.confirmedTime && ` at ${to12h(a.confirmedTime)}`}
                          </span>
                        ) : (
                          <span>
                            Would like <strong className="font-semibold text-kfm-navy-ink">{fmtDate(a.preferredDate)}</strong> · {a.preferredTime.toLowerCase()}
                          </span>
                        )}
                      </div>

                      {a.message && <p className="mt-3 text-[15px] leading-relaxed text-slate-600">“{a.message}”</p>}
                      {a.cancelReason && a.status === 'Cancelled' && <p className="mt-2 text-[13px] text-slate-500">Reason: {a.cancelReason}</p>}
                      {canManage && a.pastorNote && (
                        <p className="mt-3 flex gap-2 rounded-xl bg-[#FBF3E2] px-3 py-2 text-[13px] text-[#7A560C]">
                          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{a.pastorNote}</span>
                        </p>
                      )}

                      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
                        {a.phone && (
                          <a href={`tel:${a.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 font-semibold text-kfm-blue hover:text-kfm-navy-ink">
                            <Phone className="h-3.5 w-3.5" /> {a.phone}
                          </a>
                        )}
                        <a href={`mailto:${a.email}`} className="inline-flex items-center gap-1.5 break-all font-semibold text-kfm-blue hover:text-kfm-navy-ink">
                          <Mail className="h-3.5 w-3.5" /> {a.email}
                        </a>
                        <span className="text-slate-400">Asked {timeAgo(a.submittedAt)}</span>
                      </p>
                    </div>
                  </div>

                  {canManage && (
                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-[60px] lg:pl-0">
                    {a.status === 'Pending' && (
                      <PrimaryButton
                        size="sm"
                        Icon={CalendarCheck}
                        onClick={() => setStep({ kind: 'confirm', apt: a, date: a.preferredDate < today ? today : a.preferredDate, time: defaultTime(a.preferredTime) })}
                      >
                        Confirm
                      </PrimaryButton>
                    )}
                    {a.status === 'Confirmed' && (
                      <>
                        <PrimaryButton size="sm" Icon={CheckCheck} onClick={() => app.updateAppointment(a.id, { status: 'Completed' })}>
                          Mark as done
                        </PrimaryButton>
                        <SecondaryButton
                          size="sm"
                          Icon={CalendarClock}
                          onClick={() => setStep({ kind: 'confirm', apt: a, date: a.confirmedDate ?? a.preferredDate, time: a.confirmedTime ?? defaultTime(a.preferredTime) })}
                        >
                          Change time
                        </SecondaryButton>
                      </>
                    )}
                    {a.status === 'Cancelled' && (
                      <SecondaryButton size="sm" Icon={RotateCcw} onClick={() => app.updateAppointment(a.id, { status: 'Pending' })}>
                        Back to requests
                      </SecondaryButton>
                    )}
                    <SecondaryButton size="sm" Icon={NotebookPen} onClick={() => setNoteFor({ apt: a, note: a.pastorNote ?? '' })}>
                      {a.pastorNote ? 'Edit note' : 'Note'}
                    </SecondaryButton>
                    {(a.status === 'Pending' || a.status === 'Confirmed') && (
                      <SecondaryButton size="sm" Icon={X} onClick={() => setStep({ kind: 'cancel', apt: a, reason: '' })}>
                        Cancel
                      </SecondaryButton>
                    )}
                  </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <p className="flex items-start gap-2 text-[13px] text-slate-500">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {canManage
          ? "Only Pastoral Care can see these requests and notes; the Lead Pastor's Office sees, without changing them, the ones made to meet the Senior Pastor. The activity log records actions, never the reasons."
          : 'You can see these requests but not change them; Pastoral Care handles the replies. Their private notes are not shown here.'}
      </p>

      {/* ── Confirm / change time ── */}
      <Sheet
        open={step?.kind === 'confirm'}
        onClose={() => setStep(null)}
        title={step?.kind === 'confirm' && step.apt.status === 'Confirmed' ? 'Change the time' : 'Confirm appointment'}
        intro={step?.kind === 'confirm' ? `${step.apt.name} asked for ${fmtDate(step.apt.preferredDate)}, ${step.apt.preferredTime.toLowerCase()}.` : undefined}
        footer={
          <PrimaryButton Icon={CalendarCheck} onClick={confirm} disabled={step?.kind !== 'confirm' || !step.date || !step.time}>
            Confirm
          </PrimaryButton>
        }
      >
        {step?.kind === 'confirm' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 [&>*]:min-w-0">
              <Field label="Day" htmlFor="apt-date">
                <input id="apt-date" type="date" min={today} className={`${fieldCls} min-w-0`} value={step.date} onChange={(e) => setStep({ ...step, date: e.target.value })} />
              </Field>
              <Field label="Time" htmlFor="apt-time">
                <input id="apt-time" type="time" className={`${fieldCls} min-w-0`} value={step.time} onChange={(e) => setStep({ ...step, time: e.target.value })} />
              </Field>
            </div>
            <p className="text-[13px] text-slate-500">After confirming, you can send {first(step.apt.name)} a ready-made message by email or WhatsApp.</p>
          </div>
        )}
      </Sheet>

      {/* ── Cancel ── */}
      <Sheet
        open={step?.kind === 'cancel'}
        onClose={() => setStep(null)}
        title="Cancel this appointment?"
        intro={step?.kind === 'cancel' ? `${step.apt.name} · ${step.apt.reason}` : undefined}
        footer={
          <>
            <SecondaryButton onClick={() => setStep(null)}>Keep it</SecondaryButton>
            <PrimaryButton Icon={X} onClick={cancel}>
              Cancel appointment
            </PrimaryButton>
          </>
        }
      >
        {step?.kind === 'cancel' && (
          <Field label="Reason" hint="optional, included in the message" htmlFor="apt-reason">
            <textarea id="apt-reason" rows={3} className={fieldCls} value={step.reason} onChange={(e) => setStep({ ...step, reason: e.target.value })} placeholder="e.g. The pastor is travelling that week." />
          </Field>
        )}
      </Sheet>

      {/* ── Let the person know ── */}
      <Sheet
        open={step?.kind === 'notify'}
        onClose={() => setStep(null)}
        title={step?.kind === 'notify' ? `Let ${first(step.apt.name)} know` : ''}
        intro="You can change the message before sending it."
        footer={<SecondaryButton onClick={() => setStep(null)}>Done</SecondaryButton>}
      >
        {step?.kind === 'notify' && (
          <div className="space-y-5">
            <Field label="Message" htmlFor="apt-msg">
              <textarea id="apt-msg" rows={6} className={fieldCls} value={step.text} onChange={(e) => setStep({ ...step, text: e.target.value })} />
            </Field>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {step.apt.phone && (
                <a
                  href={`https://wa.me/${waNumber(step.apt.phone)}?text=${encodeURIComponent(step.text)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-main inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold"
                >
                  <MessageCircle className="h-4 w-4" /> Send on WhatsApp
                </a>
              )}
              <a
                href={`mailto:${step.apt.email}?subject=${encodeURIComponent(step.subject)}&body=${encodeURIComponent(step.text)}`}
                className={
                  step.apt.phone
                    ? 'inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-kfm-navy-ink ring-1 ring-slate-200 hover:ring-kfm-navy-ink'
                    : 'btn-main inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold'
                }
              >
                <Mail className="h-4 w-4" /> Send by email
              </a>
            </div>
          </div>
        )}
      </Sheet>

      {/* ── Private note ── */}
      <Sheet
        open={!!noteFor}
        onClose={() => setNoteFor(null)}
        title="Private note"
        intro={noteFor ? `${noteFor.apt.name} · only Pastoral Care sees this.` : undefined}
        footer={
          <PrimaryButton
            onClick={() => {
              if (!noteFor) return;
              app.updateAppointment(noteFor.apt.id, { pastorNote: noteFor.note.trim() || undefined });
              setNoteFor(null);
            }}
          >
            Save note
          </PrimaryButton>
        }
      >
        {noteFor && (
          <Field label="Note" htmlFor="apt-note">
            <textarea
              id="apt-note"
              rows={6}
              className={fieldCls}
              value={noteFor.note}
              onChange={(e) => setNoteFor({ ...noteFor, note: e.target.value })}
              placeholder="e.g. Second session booked for 12 January. Pray for the family."
            />
          </Field>
        )}
      </Sheet>
    </div>
  );
};
