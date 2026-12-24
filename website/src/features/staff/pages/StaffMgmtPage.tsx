import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Mail, Pencil, Plus, Trash2, Users } from 'lucide-react';
import type { StaffMember } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Avatar, EmptyState, Field, fieldCls, PageHeader, Panel, StatusPill, rise } from '@/features/dashboard/ui/kit';
import { ConfirmDialog, IconButton, PhotoPicker, PrimaryButton, Sheet, Toggle } from '@/features/dashboard/ui/overlays';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

type Form = Omit<StaffMember, 'id' | 'displayOrder'> & { id?: string };
const blank = (): Form => ({ name: '', role: '', photo: '', bio: '', email: '', isVisible: true });

interface AppSlice {
  staff: StaffMember[];
  addStaff: (s: Partial<StaffMember>) => void;
  updateStaff: (id: string, s: Partial<StaffMember>) => void;
  moveStaff: (id: string, dir: -1 | 1) => void;
  deleteStaff: (id: string) => void;
}

/** Pastoral Care: the leaders shown on the About page, in the order they appear there. */
export const StaffMgmtPage = () => {
  const app = useApp() as unknown as AppSlice;
  const list = [...app.staff].sort((a, b) => a.displayOrder - b.displayOrder);
  const visible = list.filter((s) => s.isVisible).length;
  const [form, setForm] = useState<Form | null>(null);
  const [toDelete, setToDelete] = useState<StaffMember | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const { id, ...data } = form;
    const clean = { ...data, name: data.name.trim(), role: data.role.trim(), email: data.email?.trim() || undefined };
    if (id) app.updateStaff(id, clean);
    else app.addStaff(clean);
    setForm(null);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Pastoral Care"
        title="Staff & Leadership"
        intro={`The leaders on the website's About page, in the same order. ${visible} of ${list.length} showing.`}
        actions={
          <PrimaryButton Icon={Plus} onClick={() => setForm(blank())}>
            Add a leader
          </PrimaryButton>
        }
      />

      {list.length === 0 ? (
        <Panel {...rise(1)}>
          <EmptyState
            Icon={Users}
            title="No leaders added yet"
            action={
              <PrimaryButton Icon={Plus} onClick={() => setForm(blank())}>
                Add a leader
              </PrimaryButton>
            }
          >
            The About page shows its leadership section once someone is added.
          </EmptyState>
        </Panel>
      ) : (
        <Panel {...rise(1)} bodyClassName="p-0">
          <ol className="divide-y divide-slate-100">
            {list.map((s, i) => (
              <li key={s.id} className={cx('flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-5', !s.isVisible && 'bg-slate-50/60')}>
                {/* Order */}
                <div className="flex shrink-0 flex-col items-center">
                  <IconButton Icon={ArrowUp} label={`Move ${s.name} up`} onClick={() => app.moveStaff(s.id, -1)} disabled={i === 0} />
                  <span className="text-xs font-bold tabular-nums text-slate-400">{i + 1}</span>
                  <IconButton Icon={ArrowDown} label={`Move ${s.name} down`} onClick={() => app.moveStaff(s.id, 1)} disabled={i === list.length - 1} />
                </div>

                <Avatar name={s.name} photo={s.photo || undefined} size={56} className={cx('hidden rounded-2xl sm:grid', !s.isVisible && 'opacity-50')} />
                <Avatar name={s.name} photo={s.photo || undefined} size={40} className={cx('rounded-xl sm:hidden', !s.isVisible && 'opacity-50')} />

                <div className={cx('min-w-0 flex-1', !s.isVisible && 'opacity-60')}>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-kfm-navy-ink">{s.name}</p>
                    {!s.isVisible && <StatusPill tone="neutral">Hidden</StatusPill>}
                    {!s.photo && (
                      <span className="hidden sm:inline-flex">
                        <StatusPill tone="amber">No photo</StatusPill>
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-kfm-blue">{s.role}</p>
                  {s.bio && <p className="mt-1 hidden text-[13px] leading-relaxed text-slate-500 sm:line-clamp-1">{s.bio}</p>}
                  {s.email && (
                    <p className="mt-1 hidden items-center gap-1.5 text-[13px] text-slate-500 md:flex">
                      <Mail className="h-3.5 w-3.5" /> {s.email}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col items-center gap-1 sm:flex-row">
                  <IconButton
                    Icon={s.isVisible ? EyeOff : Eye}
                    label={s.isVisible ? `Hide ${s.name} from the About page` : `Show ${s.name} on the About page`}
                    onClick={() => app.updateStaff(s.id, { isVisible: !s.isVisible })}
                  />
                  <IconButton Icon={Pencil} label={`Edit ${s.name}`} onClick={() => setForm({ ...s })} />
                  <IconButton Icon={Trash2} tone="danger" label={`Remove ${s.name}`} onClick={() => setToDelete(s)} />
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      )}

      <Sheet
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.id ? 'Edit profile' : 'Add a leader'}
        intro="This is what visitors see on the About page."
        wide
        footer={
          <PrimaryButton type="submit" form="staff-form">
            {form?.id ? 'Save profile' : 'Add leader'}
          </PrimaryButton>
        }
      >
        {form && (
          <form id="staff-form" onSubmit={submit} className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
            <Field label="Photo" hint="portrait works best">
              <PhotoPicker purpose="staff" value={form.photo ?? ''} onChange={(src) => setForm({ ...form, photo: src })} aspect="aspect-[4/5]" library={false} />
            </Field>
            <div className="min-w-0 space-y-5">
              <Field label="Name with title" htmlFor="s-name">
                <input id="s-name" required maxLength={80} className={fieldCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Pastor Grace Bih" />
              </Field>
              <Field label="Position" htmlFor="s-role">
                <input id="s-role" required maxLength={80} className={fieldCls} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g. Resident Pastor" />
              </Field>
              <Field label="Email" hint="optional, shown publicly" htmlFor="s-email">
                <input id="s-email" type="email" className={fieldCls} value={form.email ?? ''} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@kfmglobal.org" />
              </Field>
              <Field label="Short biography" hint={`${form.bio.length}/400`} htmlFor="s-bio">
                <textarea id="s-bio" rows={5} maxLength={400} className={fieldCls} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Their ministry, what they oversee, in two or three sentences." />
              </Field>
              <Toggle checked={form.isVisible} onChange={(v) => setForm({ ...form, isVisible: v })} label="Show on the About page" hint="Turn off to keep the profile without showing it." />
            </div>
          </form>
        )}
      </Sheet>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={() => toDelete && app.deleteStaff(toDelete.id)} title="Remove this profile?">
        {toDelete?.name} will be removed from the About page and this list. To keep the profile for later, hide it instead.
      </ConfirmDialog>
    </div>
  );
};
