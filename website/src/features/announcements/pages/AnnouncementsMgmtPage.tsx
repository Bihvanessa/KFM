import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Globe2, Megaphone, Pencil, Plus, Trash2 } from 'lucide-react';
import { can, type Announcement, type Role } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { EmptyState, Field, fieldCls, PageHeader, Panel, SegmentedTabs, StatusPill, rise, type PillTone } from '@/features/dashboard/ui/kit';
import { fmtDate, todayIso } from '@/features/dashboard/ui/format';
import { ConfirmDialog, IconButton, PrimaryButton, Sheet, Toggle } from '@/features/dashboard/ui/overlays';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

const PRIORITY: Record<Announcement['priority'], { label: string; hint: string }> = {
  High: { label: 'Important', hint: 'Shown first, in the main notice' },
  Medium: { label: 'Normal', hint: 'Shown in the list' },
  Low: { label: 'Low', hint: 'Shown last' },
};

type State = 'showing' | 'scheduled' | 'ended' | 'hidden';
const STATE: Record<State, { label: string; tone: PillTone }> = {
  showing: { label: 'Showing now', tone: 'green' },
  scheduled: { label: 'Scheduled', tone: 'blue' },
  ended: { label: 'Ended', tone: 'neutral' },
  hidden: { label: 'Hidden', tone: 'neutral' },
};

const stateOf = (a: Announcement, today: string): State =>
  a.status !== 'active' ? 'hidden' : a.startDate > today ? 'scheduled' : a.endDate < today ? 'ended' : 'showing';

type Form = Omit<Announcement, 'id' | 'status'> & { id?: string };
const plusDays = (iso: string, n: number) => {
  const d = new Date(iso);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};
const newForm = (): Form => ({ title: '', message: '', startDate: todayIso(), endDate: plusDays(todayIso(), 7), priority: 'Medium', showOnWebsite: false });

interface AppSlice {
  currentRole: Role;
  currentRoles: Role[];
  announcements: Announcement[];
  addAnnouncement: (a: Partial<Announcement>) => void;
  updateAnnouncement: (id: string, a: Partial<Announcement>) => void;
  deleteAnnouncement: (id: string) => void;
}

/** Secretariat: short notices for the congregation (fasting days, class registrations, building drives…). */
export const AnnouncementsMgmtPage = () => {
  const app = useApp() as unknown as AppSlice;
  const canEdit = can(app.currentRoles, 'announcements.manage');
  const today = todayIso();
  const [tab, setTab] = useState<'current' | 'ended'>('current');
  const [form, setForm] = useState<Form | null>(null);
  const [toDelete, setToDelete] = useState<Announcement | null>(null);

  const order: Record<State, number> = { showing: 0, scheduled: 1, hidden: 2, ended: 3 };
  const prio: Record<Announcement['priority'], number> = { High: 0, Medium: 1, Low: 2 };
  const all = [...app.announcements].sort(
    (a, b) => order[stateOf(a, today)] - order[stateOf(b, today)] || prio[a.priority] - prio[b.priority] || b.startDate.localeCompare(a.startDate),
  );
  const current = all.filter((a) => stateOf(a, today) !== 'ended');
  const ended = all.filter((a) => stateOf(a, today) === 'ended');
  const shown = tab === 'current' ? current : ended;
  const showingCount = all.filter((a) => stateOf(a, today) === 'showing').length;
  const datesOk = !form || form.endDate >= form.startDate;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form || !datesOk) return;
    const { id, ...data } = form;
    if (id) app.updateAnnouncement(id, data);
    else app.addAnnouncement(data);
    setForm(null);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={canEdit ? 'Secretariat' : "Lead Pastor's view"}
        title="Announcements"
        intro={`Short notices for the congregation. Each one shows between its start and end dates. ${showingCount} showing today.`}
        actions={
          canEdit && (
            <PrimaryButton Icon={Plus} onClick={() => setForm(newForm())}>
              New announcement
            </PrimaryButton>
          )
        }
      />

      <div {...rise(1)} className="dash-rise">
        <SegmentedTabs
          label="Which announcements"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'current', label: 'Current & upcoming', count: current.length },
            { value: 'ended', label: 'Ended', count: ended.length },
          ]}
        />
      </div>

      {shown.length === 0 ? (
        <Panel {...rise(2)}>
          <EmptyState
            Icon={Megaphone}
            title={tab === 'current' ? 'No announcements right now' : 'Nothing has ended yet'}
            action={
              canEdit && tab === 'current' ? (
                <PrimaryButton Icon={Plus} onClick={() => setForm(newForm())}>
                  New announcement
                </PrimaryButton>
              ) : undefined
            }
          />
        </Panel>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {shown.map((a, i) => {
            const st = stateOf(a, today);
            return (
              <article
                key={a.id}
                {...rise(i + 2)}
                className={cx(
                  'dash-rise flex flex-col rounded-[22px] bg-white p-6 ring-1 ring-slate-200/70',
                  a.priority === 'High' && st === 'showing' && 'ring-2 ring-kfm-navy-ink',
                  (st === 'hidden' || st === 'ended') && 'opacity-70',
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone={STATE[st].tone} dot>
                    {STATE[st].label}
                  </StatusPill>
                  {a.priority === 'High' && <StatusPill tone="navy">Important</StatusPill>}
                  {a.showOnWebsite ? (
                    <StatusPill tone="blue">
                      <Globe2 className="h-3 w-3" /> On the website
                    </StatusPill>
                  ) : (
                    <StatusPill tone="neutral">Workers only</StatusPill>
                  )}
                </div>
                <h3 className="mt-4 font-display text-[1.45rem] leading-snug text-kfm-navy-ink">{a.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-slate-600">{a.message}</p>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <p className="text-[13px] text-slate-500">
                    {fmtDate(a.startDate)} → {fmtDate(a.endDate)}
                  </p>
                  {canEdit && (
                    <div className="-mr-2 flex">
                      <IconButton
                        Icon={a.status === 'active' ? EyeOff : Eye}
                        label={a.status === 'active' ? 'Hide from the website' : 'Show on the website'}
                        onClick={() => app.updateAnnouncement(a.id, { status: a.status === 'active' ? 'inactive' : 'active' })}
                      />
                      <IconButton Icon={Pencil} label={`Edit ${a.title}`} onClick={() => setForm({ ...a })} />
                      <IconButton Icon={Trash2} tone="danger" label={`Delete ${a.title}`} onClick={() => setToDelete(a)} />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Sheet
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.id ? 'Edit announcement' : 'New announcement'}
        intro="It appears on the website from the start date and disappears after the end date."
        footer={
          <PrimaryButton type="submit" form="ann-form" disabled={!datesOk}>
            {form?.id ? 'Save changes' : 'Post announcement'}
          </PrimaryButton>
        }
      >
        {form && (
          <form id="ann-form" onSubmit={submit} className="space-y-5">
            <Field label="Headline" htmlFor="a-title">
              <input id="a-title" required maxLength={90} className={fieldCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. 3 days of fasting and prayer" />
            </Field>
            <Field label="Message" hint={`${form.message.length}/300`} htmlFor="a-msg">
              <textarea id="a-msg" rows={4} required maxLength={300} className={fieldCls} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Who, what, when and where, in two or three sentences" />
            </Field>
            <div className="grid grid-cols-2 gap-5">
              <Field label="Show from" htmlFor="a-start">
                <input id="a-start" type="date" required className={fieldCls} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </Field>
              <Field label="Until" htmlFor="a-end">
                <input id="a-end" type="date" required min={form.startDate} className={fieldCls} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </Field>
            </div>
            {!datesOk && <p className="text-[13px] text-kfm-rose-hover">The end date must be on or after the start date.</p>}
            <Toggle
              checked={!!form.showOnWebsite}
              onChange={(v) => setForm({ ...form, showOnWebsite: v })}
              label="Show on the public website"
              hint={form.showOnWebsite ? 'Visitors will see it on the homepage between these dates.' : 'Off: only workers see it in the dashboard.'}
            />
            <fieldset>
              <legend className="mb-2 text-[13px] font-semibold text-kfm-navy-ink">How important?</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {(Object.keys(PRIORITY) as Announcement['priority'][]).map((p) => (
                  <label
                    key={p}
                    className={cx(
                      'cursor-pointer rounded-2xl px-4 py-3 ring-1 transition-all',
                      form.priority === p ? 'bg-kfm-navy-ink text-white ring-kfm-navy-ink' : 'bg-slate-50 text-kfm-navy-ink ring-slate-200 hover:ring-kfm-navy-ink',
                    )}
                  >
                    <input type="radio" name="priority" value={p} checked={form.priority === p} onChange={() => setForm({ ...form, priority: p })} className="sr-only" />
                    <span className="block text-sm font-semibold">{PRIORITY[p].label}</span>
                    <span className={cx('mt-0.5 block text-xs', form.priority === p ? 'text-white/65' : 'text-slate-500')}>{PRIORITY[p].hint}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </form>
        )}
      </Sheet>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={() => toDelete && app.deleteAnnouncement(toDelete.id)} title="Delete this announcement?">
        "{toDelete?.title}" will be removed. To keep it for later, hide it instead.
      </ConfirmDialog>
    </div>
  );
};
