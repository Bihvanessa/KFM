import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, KeyRound, LogOut, MailCheck, RotateCcw, ShieldAlert, Trash2, UserCog, UserMinus, UserPlus, Users, Wifi, X } from 'lucide-react';
import { EXTRA_ROLE_CHOICES, ROLES, type Role } from '@kfm/shared';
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
  /** Other positions they also hold */
  extraRoles: Role[];
  /** A position they applied for from their account page */
  roleRequest: { role: Role; note: string; at: string } | null;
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
  [ROLES.ASSISTANT_PASTOR]: 'Appointments, prayer requests, new visitors, the School of Spiritual Foundation, devotionals and the staff list.',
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
  const { user: me, refreshUser } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'active' | 'removed'>('active');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState<{ name: string; email: string; phone: string; role: Role; extraRoles: Role[]; department: string } | null>(null);
  const [roleFor, setRoleFor] = useState<{ w: Worker; role: Role; extras: Role[] } | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [formError, setFormError] = useState('');

  const list = useQuery({ queryKey: ['workers'], queryFn: () => api<{ workers: Worker[] }>('/workers') });
  const workers = list.data?.workers ?? [];
  const refresh = () => qc.invalidateQueries({ queryKey: ['workers'] });
  const onError = (e: unknown) => showToast(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.', 'error');

  const add = useMutation({
    mutationFn: (body: NonNullable<typeof adding>) =>
      api<{ worker: Worker; emailed: boolean; merged?: boolean; added?: Role[] }>('/workers', {
        body: { ...body, extraRoles: body.extraRoles.filter((r) => r !== body.role), phone: body.phone || undefined, department: body.department || undefined },
      }),
    onSuccess: (r) => {
      setAdding(null);
      refresh();
      if (r.worker.id === me?.id) refreshUser().catch(() => {});
      if (r.merged) {
        const teams = (r.added ?? []).map((x) => ROLE_SHORT[x] ?? x).join(' and ');
        showToast(`${r.worker.name} already had an account, so ${teams} was added to it.${r.emailed ? ' They have been told by email.' : ''}`);
        return;
      }
      showToast(r.emailed ? `Account created. Login details sent to ${r.worker.email}.` : 'Account created, but the email could not be sent. Use "Send new password".', r.emailed ? 'success' : 'warning');
    },
    onError: (e) => setFormError(e instanceof ApiError ? e.message : 'Could not create the account.'),
  });
  const patch = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown>; message?: string }) => api(`/workers/${id}`, { method: 'PATCH', body }),
    onSuccess: (_r, v) => {
      refresh();
      if (v.id === me?.id) refreshUser().catch(() => {}); // your own menu changes straight away
      showToast(
        v.message ??
          (v.body.role ? 'Role changed. They have been signed out so it takes effect now.' : v.body.status === 'INACTIVE' ? 'Access removed and signed out everywhere.' : 'Access restored.'),
      );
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
  const shown = (tab === 'active' ? active : removed).filter((w) => !q || [w.name, w.email, w.role, ...(w.extraRoles ?? []), w.department, w.phone ?? ''].some((v) => v.toLowerCase().includes(q)));
  const busy = patch.isPending || newPassword.isPending || signOut.isPending || remove.isPending;

  const stats = [
    { label: 'Active workers', value: active.length, hint: `${removed.length} with access removed`, Icon: Users },
    { label: 'Signed in now', value: active.filter((w) => w.signedInDevices > 0).length, hint: 'On at least one device', Icon: Wifi },
    { label: 'Not signed in yet', value: active.filter((w) => w.waitingForFirstSignIn).length, hint: 'Still on the emailed password', Icon: MailCheck },
    { label: 'Locked', value: active.filter((w) => w.locked).length, hint: 'Too many wrong passwords', Icon: ShieldAlert },
  ];

  // Someone who already has an account with the email being typed: the new positions go onto that account
  const existing = adding ? workers.find((w) => w.email.toLowerCase() === adding.email.trim().toLowerCase()) : undefined;

  const submitAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!adding) return;
    setFormError('');
    add.mutate(existing ? { ...adding, name: existing.name } : adding);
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
        intro="Create an account for each worker; their login is emailed to them. A team can have as many workers as you need. Someone who serves on two or more teams keeps one account: tick their other teams when you add them, or add them again with the same email."
        actions={
          <PrimaryButton
            Icon={UserPlus}
            onClick={() => {
              setFormError('');
              setAdding({ name: '', email: '', phone: '', role: ROLES.MEDIA, extraRoles: [], department: '' });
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
                        {(w.extraRoles ?? []).map((r) => (
                          <StatusPill key={r} tone="neutral">
                            Also {ROLE_SHORT[r] ?? r}
                          </StatusPill>
                        ))}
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
                      {w.status === 'ACTIVE' && w.roleRequest && (
                        <div className="mt-3 flex flex-col gap-3 rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200 sm:flex-row sm:items-center">
                          <p className="min-w-0 flex-1 text-sm text-slate-600">
                            <span className="font-semibold text-kfm-navy-ink">Asked to also join the {ROLE_SHORT[w.roleRequest.role] ?? w.roleRequest.role}</span>
                            {w.roleRequest.at && <span className="text-slate-400"> · {timeAgo(w.roleRequest.at)}</span>}
                            {w.roleRequest.note && <span className="mt-0.5 block text-[13px] text-slate-500">&ldquo;{w.roleRequest.note}&rdquo;</span>}
                          </p>
                          <div className="flex shrink-0 gap-2">
                            <PrimaryButton
                              size="sm"
                              Icon={Check}
                              disabled={busy}
                              onClick={() => patch.mutate({ id: w.id, body: { request: 'accept' }, message: `Accepted. ${w.name} can now also work as ${ROLE_SHORT[w.roleRequest!.role]}, and has been told by email.` })}
                            >
                              Accept
                            </PrimaryButton>
                            <SecondaryButton
                              size="sm"
                              Icon={X}
                              disabled={busy}
                              onClick={() => patch.mutate({ id: w.id, body: { request: 'decline' }, message: `Declined. ${w.name} has been told by email.` })}
                            >
                              Decline
                            </SecondaryButton>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-[60px] lg:pl-0">
                    {w.status === 'ACTIVE' ? (
                      <>
                        <SecondaryButton size="sm" Icon={UserCog} disabled={busy} onClick={() => setRoleFor({ w, role: w.role, extras: w.extraRoles ?? [] })}>
                          Positions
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
        intro="They get an email with a temporary password, which they must change the first time they sign in. Already a worker? Enter their email to add another team to their account."
        wide
        footer={
          <PrimaryButton type="submit" form="worker-form" Icon={existing ? UserCog : MailCheck} disabled={add.isPending || existing?.status === 'INACTIVE'}>
            {add.isPending ? 'Saving…' : existing ? 'Add to their account' : 'Create and email login'}
          </PrimaryButton>
        }
      >
        {adding && (
          <form id="worker-form" onSubmit={submitAdd} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" htmlFor="w-name">
                <input id="w-name" required={!existing} minLength={2} maxLength={100} className={fieldCls} value={existing ? existing.name : adding.name} disabled={!!existing} onChange={(e) => setAdding({ ...adding, name: e.target.value })} placeholder="e.g. Brenda Nkem" />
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
            {existing && (
              <p className={cx('rounded-2xl px-4 py-3 text-sm leading-relaxed ring-1', existing.status === 'INACTIVE' ? 'bg-kfm-rose-soft text-kfm-rose-hover ring-kfm-rose/20' : 'bg-kfm-ice text-slate-600 ring-kfm-navy-ink/15')}>
                {existing.status === 'INACTIVE' ? (
                  <>
                    <strong>{existing.name}</strong> already has an account with this email, but their access was removed. Restore it first, then add the team.
                  </>
                ) : (
                  <>
                    <strong className="text-kfm-navy-ink">{existing.name}</strong> already has an account with this email (
                    {[existing.role, ...(existing.extraRoles ?? [])].map((r) => ROLE_SHORT[r] ?? r).join(', ')}). The teams you choose below are added to it: they keep
                    their password, and get an email telling them.
                  </>
                )}
              </p>
            )}
            <RolePicker
              value={adding.role}
              onChange={(role) => setAdding({ ...adding, role, extraRoles: adding.extraRoles.filter((r) => r !== role) })}
              legend={existing ? 'Team to add' : 'Main role'}
            />
            <ExtraRolesPicker main={adding.role} value={adding.extraRoles} onChange={(extraRoles) => setAdding({ ...adding, extraRoles })} />
            {formError && <p className="rounded-xl bg-kfm-rose-soft px-4 py-3 text-sm text-kfm-rose-hover">{formError}</p>}
          </form>
        )}
      </Sheet>

      {/* ── Positions: the main role and any other teams ── */}
      {(() => {
        if (!roleFor) return <Sheet open={false} onClose={() => setRoleFor(null)} title="Positions">{null}</Sheet>;
        const { w, role, extras } = roleFor;
        const self = w.id === me?.id;
        const cleanExtras = extras.filter((r) => r !== role);
        const before = (w.extraRoles ?? []).filter((r) => r !== w.role);
        const roleChanged = role !== w.role;
        const extrasChanged = cleanExtras.length !== before.length || cleanExtras.some((r) => !before.includes(r));
        const loses = roleChanged || before.some((r) => !cleanExtras.includes(r) && r !== role);
        return (
          <Sheet
            open
            onClose={() => setRoleFor(null)}
            title={`${w.name}'s positions`}
            intro={
              loses
                ? 'Taking a position away signs them out, so the change takes effect straight away.'
                : 'Adding a team keeps them signed in. The new pages appear the next time they open the dashboard.'
            }
            wide
            footer={
              <PrimaryButton
                disabled={(!roleChanged && !extrasChanged) || patch.isPending}
                onClick={() => {
                  patch.mutate({
                    id: w.id,
                    body: { ...(roleChanged ? { role } : {}), extraRoles: cleanExtras },
                    message: loses ? 'Positions saved. They have been signed out so it takes effect now.' : 'Positions saved.',
                  });
                  setRoleFor(null);
                }}
              >
                Save positions
              </PrimaryButton>
            }
          >
            <div className="space-y-7">
              {self ? (
                <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 ring-1 ring-slate-200">
                  Your main role is <strong className="text-kfm-navy-ink">{ROLE_SHORT[w.role]}</strong>. Another System Admin must change it, but you can add yourself to other teams below.
                </p>
              ) : (
                <RolePicker
                  value={role}
                  onChange={(r) => setRoleFor({ ...roleFor, role: r })}
                  current={w.role}
                />
              )}
              <ExtraRolesPicker main={role} value={cleanExtras} onChange={(next) => setRoleFor({ ...roleFor, extras: next })} />
            </div>
          </Sheet>
        );
      })()}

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

const RolePicker = ({ value, onChange, current, legend = 'Main role' }: { value: Role; onChange: (r: Role) => void; current?: Role; legend?: string }) => (
  <fieldset>
    <legend className="mb-2 text-[13px] font-semibold text-kfm-navy-ink">{legend}</legend>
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

/** Other teams someone also serves on (any number of workers can be on each team). */
const ExtraRolesPicker = ({ main, value, onChange }: { main: Role; value: Role[]; onChange: (r: Role[]) => void }) => (
  <fieldset>
    <legend className="mb-1 text-[13px] font-semibold text-kfm-navy-ink">Also serves on</legend>
    <p className="mb-3 text-xs text-slate-500">Optional. Tick every other team they work in: they can open everything these teams allow, with one account.</p>
    <div className="grid gap-2 sm:grid-cols-2">
      {EXTRA_ROLE_CHOICES.filter((r) => r !== main).map((r) => {
        const on = value.includes(r);
        return (
          <label
            key={r}
            className={cx('flex cursor-pointer gap-3 rounded-2xl px-4 py-3 ring-1 transition-all', on ? 'bg-kfm-ice ring-kfm-navy-ink' : 'bg-slate-50 ring-slate-200 hover:ring-kfm-navy-ink')}
          >
            <input
              type="checkbox"
              checked={on}
              onChange={() => onChange(on ? value.filter((x) => x !== r) : [...value, r])}
              className="mt-0.5 h-4 w-4 shrink-0 accent-kfm-navy-ink"
            />
            <span>
              <span className="block text-sm font-semibold text-kfm-navy-ink">{ROLE_SHORT[r]}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">{ROLE_INFO[r]}</span>
            </span>
          </label>
        );
      })}
    </div>
    <p className="mt-3 text-xs text-slate-500">System Admin can only be a main role.</p>
  </fieldset>
);
