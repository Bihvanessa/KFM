import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, LogOut, MailCheck, RotateCcw, ShieldAlert, Trash2, UserCog, UserMinus, UserPlus, Users, Wifi } from 'lucide-react';
import { ROLES, type Role } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { useAuth } from '@/app/auth';
import { api, ApiError } from '@/lib/api';
import { Avatar, EmptyState, Field, fieldCls, PageHeader, Panel, SegmentedTabs, Skeleton, StatCard, StatusPill, rise } from '@/features/dashboard/ui/kit';
import { fmtDate, timeAgo } from '@/features/dashboard/ui/format';
import { ConfirmDialog, HoldButton, PrimaryButton, SearchField, SecondaryButton, Sheet } from '@/features/dashboard/ui/overlays';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

interface Worker {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  department: string;
  status: 'ACTIVE' | 'INACTIVE';
  lastLoginAt: string | null;
  createdAt: string;
  waitingForFirstSignIn: boolean;
  locked: boolean;
  signedInDevices: number;
}

/** What each role opens, in plain words, so the admin picks the right one. */
const ROLE_INFO: Record<Role, string> = {
  [ROLES.MEDIA]: 'Sermons, events, livestream, service gallery and homepage highlights.',
  [ROLES.SECRETARY]: 'The people registered for events, partnership forms, announcements and contact messages.',
  [ROLES.ASSISTANT_PASTOR]: 'Appointments, prayer requests, new visitors, the discipleship class, devotionals and the staff list.',
  [ROLES.SENIOR_PASTOR]: 'Sees the whole ministry: registrations, finances, partners, appointments and the activity log.',
  [ROLES.TREASURER]: 'All church finances: money in and out, and the reports. Can read the list of partners.',
  [ROLES.SYSTEM_ADMIN]: 'Worker accounts and the activity log. Give this to as few people as possible.',
};
const ROLE_SHORT: Record<Role, string> = {
  [ROLES.MEDIA]: 'Media Team',
  [ROLES.SECRETARY]: 'Secretariat',
  [ROLES.ASSISTANT_PASTOR]: 'Pastoral Care',
  [ROLES.SENIOR_PASTOR]: "Lead Pastor's Office",
  [ROLES.TREASURER]: 'Treasury',
  [ROLES.SYSTEM_ADMIN]: 'System Admin',
};

type Confirm =
  | { kind: 'password' | 'signout' | 'remove' | 'restore'; w: Worker }
  | { kind: 'delete'; w: Worker; typed: string };

/** System Admin: create worker accounts, change roles, sign people out and remove access. All checked again on the server. */
export const WorkersMgmtPage = () => {
  const { showToast } = useApp() as unknown as { showToast: (m: string, t?: string) => void };
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'active' | 'removed'>('active');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState<{ name: string; email: string; phone: string; role: Role; department: string } | null>(null);
  const [roleFor, setRoleFor] = useState<{ w: Worker; role: Role } | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [formError, setFormError] = useState('');

  const list = useQuery({ queryKey: ['workers'], queryFn: () => api<{ workers: Worker[] }>('/workers') });
  const workers = list.data?.workers ?? [];
  const refresh = () => qc.invalidateQueries({ queryKey: ['workers'] });
  const onError = (e: unknown) => showToast(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.', 'error');

  const add = useMutation({
    mutationFn: (body: NonNullable<typeof adding>) => api<{ worker: Worker; emailed: boolean }>('/workers', { body: { ...body, phone: body.phone || undefined, department: body.department || undefined } }),
    onSuccess: (r) => {
      setAdding(null);
      refresh();
      showToast(r.emailed ? `Account created. Login details sent to ${r.worker.email}.` : 'Account created, but the email could not be sent. Use "Send new password".', r.emailed ? 'success' : 'warning');
    },
    onError: (e) => setFormError(e instanceof ApiError ? e.message : 'Could not create the account.'),
  });
  const patch = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, string> }) => api(`/workers/${id}`, { method: 'PATCH', body }),
    onSuccess: (_r, v) => {
      refresh();
      showToast(v.body.role ? 'Role changed. They have been signed out so it takes effect now.' : v.body.status === 'INACTIVE' ? 'Access removed and signed out everywhere.' : 'Access restored.');
    },
    onError,
  });
  const newPassword = useMutation({
    mutationFn: (w: Worker) => api<{ emailed: boolean }>(`/workers/${w.id}/new-password`, { method: 'POST', body: {} }),
    onSuccess: (r, w) => {
      refresh();
      showToast(r.emailed ? `New temporary password sent to ${w.email}.` : 'Password reset, but the email could not be sent.', r.emailed ? 'success' : 'warning');
    },
    onError,
  });
  const signOut = useMutation({
    mutationFn: (w: Worker) => api<{ count: number }>(`/workers/${w.id}/sign-out`, { method: 'POST', body: {} }),
    onSuccess: (r) => {
      refresh();
      showToast(r.count ? `Signed out on ${r.count} device${r.count === 1 ? '' : 's'}.` : 'They were not signed in anywhere.');
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (w: Worker) => api(`/workers/${w.id}`, { method: 'DELETE' }),
    onSuccess: () => {
      refresh();
      showToast('Account deleted.', 'warning');
    },
    onError,
  });

  const active = workers.filter((w) => w.status === 'ACTIVE');
  const removed = workers.filter((w) => w.status === 'INACTIVE');
  const q = query.trim().toLowerCase();
  const shown = (tab === 'active' ? active : removed).filter((w) => !q || [w.name, w.email, w.role, w.department, w.phone ?? ''].some((v) => v.toLowerCase().includes(q)));
  const busy = patch.isPending || newPassword.isPending || signOut.isPending || remove.isPending;

  const stats = [
    { label: 'Active workers', value: active.length, hint: `${removed.length} with access removed`, Icon: Users },
    { label: 'Signed in now', value: active.filter((w) => w.signedInDevices > 0).length, hint: 'On at least one device', Icon: Wifi },
    { label: 'Not signed in yet', value: active.filter((w) => w.waitingForFirstSignIn).length, hint: 'Still on the emailed password', Icon: MailCheck },
    { label: 'Locked', value: active.filter((w) => w.locked).length, hint: 'Too many wrong passwords', Icon: ShieldAlert },
  ];

  const submitAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!adding) return;
    setFormError('');
    add.mutate(adding);
  };

  const runConfirm = () => {
    if (!confirm) return;
    const { w } = confirm;
    if (confirm.kind === 'password') newPassword.mutate(w);
    if (confirm.kind === 'signout') signOut.mutate(w);
    if (confirm.kind === 'restore') patch.mutate({ id: w.id, body: { status: 'ACTIVE' } });
    if (confirm.kind === 'delete') remove.mutate(w);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="System Admin"
        title="Worker Accounts"
        intro="Create an account for each worker; their login is emailed to them. One role per person, and the role decides what they can open."
        actions={
          <PrimaryButton
            Icon={UserPlus}
            onClick={() => {
              setFormError('');
              setAdding({ name: '', email: '', phone: '', role: ROLES.MEDIA, department: '' });
            }}
          >
            Add a worker
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} stat={s} index={i + 1} />
        ))}
      </div>

      <Panel {...rise(5)} bodyClassName="p-0">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center xl:justify-between">
          <SegmentedTabs
            label="Which accounts"
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'active', label: 'Active', count: active.length },
              { value: 'removed', label: 'Access removed', count: removed.length },
            ]}
          />
          <SearchField value={query} onChange={setQuery} placeholder="Search name, email or role" />
        </div>

        {list.isLoading ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        ) : list.isError ? (
          <EmptyState Icon={ShieldAlert} title="Could not load the accounts" action={<SecondaryButton onClick={() => list.refetch()}>Try again</SecondaryButton>}>
            {list.error instanceof ApiError ? list.error.message : 'Please try again.'}
          </EmptyState>
        ) : shown.length === 0 ? (
          <EmptyState Icon={Users} title={q ? 'No accounts match your search' : tab === 'removed' ? 'Nobody has had their access removed' : 'No workers yet'} />
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map((w) => {
              const isMe = w.id === me?.id;
              return (
                <li key={w.id} className="flex flex-col gap-4 px-4 py-5 sm:p-5 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 gap-4">
                    <Avatar name={w.name} size={44} className={cx(w.status === 'INACTIVE' && 'opacity-50')} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-kfm-navy-ink">{w.name}</p>
                        {isMe && <StatusPill tone="navy">You</StatusPill>}
                        <StatusPill tone="blue">{ROLE_SHORT[w.role] ?? w.role}</StatusPill>
                        {w.locked && (
                          <StatusPill tone="amber" dot>
                            Locked for now
                          </StatusPill>
                        )}
                        {w.status === 'ACTIVE' && w.waitingForFirstSignIn && <StatusPill tone="amber">Not signed in yet</StatusPill>}
                        {w.signedInDevices > 0 && (
                          <StatusPill tone="green" dot>
                            Signed in · {w.signedInDevices} device{w.signedInDevices === 1 ? '' : 's'}
                          </StatusPill>
                        )}
                      </div>
                      <p className="mt-1 break-all text-sm text-slate-500">
                        {w.email}
                        {w.phone && ` · ${w.phone}`}
                      </p>
                      <p className="mt-0.5 text-[13px] text-slate-400">
                        {w.department} · {w.lastLoginAt ? `Last signed in ${timeAgo(w.lastLoginAt).replace(/^(Just|Yesterday)/, (m) => m.toLowerCase())}` : `Added ${fmtDate(w.createdAt)}, never signed in`}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-[60px] lg:pl-0">
                    {w.status === 'ACTIVE' ? (
                      <>
                        <SecondaryButton size="sm" Icon={UserCog} disabled={isMe || busy} onClick={() => setRoleFor({ w, role: w.role })} title={isMe ? "You can't change your own role" : undefined}>
                          Role
                        </SecondaryButton>
                        <SecondaryButton size="sm" Icon={KeyRound} disabled={busy} onClick={() => setConfirm({ kind: 'password', w })}>
                          New password
                        </SecondaryButton>
                        <SecondaryButton size="sm" Icon={LogOut} disabled={busy || w.signedInDevices === 0} onClick={() => setConfirm({ kind: 'signout', w })}>
                          Sign out
                        </SecondaryButton>
                        {!isMe && (
                          <HoldButton Icon={UserMinus} disabled={busy} onConfirm={() => patch.mutate({ id: w.id, body: { status: 'INACTIVE' } })}>
                            Remove access
                          </HoldButton>
                        )}
                      </>
                    ) : (
                      <>
                        <SecondaryButton size="sm" Icon={RotateCcw} disabled={busy} onClick={() => setConfirm({ kind: 'restore', w })}>
                          Restore access
                        </SecondaryButton>
                        <SecondaryButton size="sm" Icon={Trash2} disabled={busy} onClick={() => setConfirm({ kind: 'delete', w, typed: '' })} className="hover:!text-kfm-rose-hover">
                          Delete
                        </SecondaryButton>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <p className="text-[13px] leading-relaxed text-slate-500">
        To remove access, press and hold the button. They are signed out at once and can't sign in again until you restore it. An account can only be deleted after its
        access has been removed; the activity log keeps a record either way.
      </p>

      {/* ── Add a worker ── */}
      <Sheet
        open={!!adding}
        onClose={() => setAdding(null)}
        title="Add a worker"
        intro="They get an email with a temporary password, which they must change the first time they sign in."
        wide
        footer={
          <PrimaryButton type="submit" form="worker-form" Icon={MailCheck} disabled={add.isPending}>
            {add.isPending ? 'Creating…' : 'Create and email login'}
          </PrimaryButton>
        }
      >
        {adding && (
          <form id="worker-form" onSubmit={submitAdd} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" htmlFor="w-name">
                <input id="w-name" required minLength={2} maxLength={100} className={fieldCls} value={adding.name} onChange={(e) => setAdding({ ...adding, name: e.target.value })} placeholder="e.g. Brenda Nkem" />
              </Field>
              <Field label="Email" hint="their login goes here" htmlFor="w-email">
                <input id="w-email" type="email" required className={fieldCls} value={adding.email} onChange={(e) => setAdding({ ...adding, email: e.target.value })} placeholder="name@example.com" />
              </Field>
              <Field label="Phone" hint="optional" htmlFor="w-phone">
                <input id="w-phone" type="tel" className={fieldCls} value={adding.phone} onChange={(e) => setAdding({ ...adding, phone: e.target.value })} placeholder="+237 6XX XXX XXX" />
              </Field>
              <Field label="Department" hint="optional" htmlFor="w-dept">
                <input id="w-dept" maxLength={80} className={fieldCls} value={adding.department} onChange={(e) => setAdding({ ...adding, department: e.target.value })} placeholder="Filled in from the role if empty" />
              </Field>
            </div>
            <RolePicker value={adding.role} onChange={(role) => setAdding({ ...adding, role })} />
            {formError && <p className="rounded-xl bg-kfm-rose-soft px-4 py-3 text-sm text-kfm-rose-hover">{formError}</p>}
          </form>
        )}
      </Sheet>

      {/* ── Change role ── */}
      <Sheet
        open={!!roleFor}
        onClose={() => setRoleFor(null)}
        title="Change role"
        intro={roleFor ? `${roleFor.w.name} will be signed out so the new role takes effect straight away.` : undefined}
        footer={
          <PrimaryButton
            disabled={!roleFor || roleFor.role === roleFor.w.role || patch.isPending}
            onClick={() => {
              if (!roleFor) return;
              patch.mutate({ id: roleFor.w.id, body: { role: roleFor.role } });
              setRoleFor(null);
            }}
          >
            Change role
          </PrimaryButton>
        }
      >
        {roleFor && <RolePicker value={roleFor.role} onChange={(role) => setRoleFor({ ...roleFor, role })} current={roleFor.w.role} />}
      </Sheet>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirm}
        danger={confirm?.kind === 'delete'}
        confirmDisabled={confirm?.kind === 'delete' && confirm.typed.trim().toLowerCase() !== confirm.w.name.trim().toLowerCase()}
        confirmLabel={{ password: 'Send new password', signout: 'Sign out everywhere', remove: 'Remove access', restore: 'Restore access', delete: 'Delete for good' }[confirm?.kind ?? 'password']}
        title={
          confirm
            ? {
                password: `Send ${confirm.w.name} a new password?`,
                signout: `Sign ${confirm.w.name} out everywhere?`,
                remove: `Remove ${confirm.w.name}'s access?`,
                restore: `Restore ${confirm.w.name}'s access?`,
                delete: `Delete ${confirm.w.name}'s account?`,
              }[confirm.kind]
            : ''
        }
      >
        {confirm?.kind === 'password' && <>Their current password stops working and a new temporary one is emailed to {confirm.w.email}. Use this if they lost the first email or forgot their password.</>}
        {confirm?.kind === 'signout' && <>They will be signed out on all {confirm.w.signedInDevices} device(s), for example if a phone was lost. They can sign in again with their password.</>}
        {confirm?.kind === 'restore' && <>They can sign in again with the role {ROLE_SHORT[confirm.w.role]}. If they have forgotten their password, send a new one afterwards.</>}
        {confirm?.kind === 'delete' && (
          <div className="space-y-3">
            <p>This can't be undone. Their name stays in the activity log. Type their name to confirm:</p>
            <input
              aria-label="Type their name to confirm"
              className={fieldCls}
              value={confirm.typed}
              onChange={(e) => setConfirm({ ...confirm, typed: e.target.value })}
              placeholder={confirm.w.name}
              autoComplete="off"
            />
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
};

const RolePicker = ({ value, onChange, current }: { value: Role; onChange: (r: Role) => void; current?: Role }) => (
  <fieldset>
    <legend className="mb-2 text-[13px] font-semibold text-kfm-navy-ink">Role</legend>
    <div className="grid gap-2 sm:grid-cols-2">
      {(Object.values(ROLES) as Role[]).map((r) => {
        const on = value === r;
        return (
          <label
            key={r}
            className={cx(
              'cursor-pointer rounded-2xl px-4 py-3 ring-1 transition-all',
              on ? 'bg-kfm-navy-ink text-white ring-kfm-navy-ink' : 'bg-slate-50 text-kfm-navy-ink ring-slate-200 hover:ring-kfm-navy-ink',
            )}
          >
            <input type="radio" name="role" value={r} checked={on} onChange={() => onChange(r)} className="sr-only" />
            <span className="flex items-center gap-2 text-sm font-semibold">
              {ROLE_SHORT[r]}
              {current === r && <span className={cx('text-xs font-normal', on ? 'text-white/60' : 'text-slate-400')}>(now)</span>}
            </span>
            <span className={cx('mt-0.5 block text-xs leading-relaxed', on ? 'text-white/70' : 'text-slate-500')}>{ROLE_INFO[r]}</span>
          </label>
        );
      })}
    </div>
  </fieldset>
);
