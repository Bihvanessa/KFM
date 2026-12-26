import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, BadgeCheck, KeyRound, Laptop, LogOut, MailCheck, Send, ShieldCheck, Smartphone } from 'lucide-react';
import { EXTRA_ROLE_CHOICES, PORTAL, ROLES, type Role } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { useAuth } from '@/app/auth';
import { api, ApiError } from '@/lib/api';
import { fieldCls, PageHeader, Panel, Skeleton, StatusPill } from '@/features/dashboard/ui/kit';
import { TEAM_NAME } from '@/features/dashboard/nav';

interface DeviceSession {
  id: string;
  device: string;
  signedInAt: string;
  lastActiveAt: string;
  current: boolean;
}

const when = (iso: string) => {
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60_000);
  if (mins < 2) return 'Active now';
  if (mins < 60) return `Active ${mins} minutes ago`;
  if (mins < 24 * 60) return `Active ${Math.round(mins / 60)} hour${Math.round(mins / 60) === 1 ? '' : 's'} ago`;
  return `Last active ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`;
};

const isPhone = (device: string) => /iPhone|iPad|Android/.test(device);

/** Sign-in & security: change password, and see / sign out the devices this worker is signed in on. */
export const SecurityPage = () => {
  const { user } = useAuth();
  const { showToast } = useApp();
  const qc = useQueryClient();
  const sessions = useQuery({ queryKey: ['my-sessions'], queryFn: () => api<{ sessions: DeviceSession[] }>('/auth/sessions') });
  const list = sessions.data?.sessions ?? [];
  const others = list.filter((s) => !s.current);

  const onError = (err: unknown) => showToast(err instanceof ApiError ? err.message : 'Something went wrong.', 'error');
  const endOne = useMutation({
    mutationFn: (id: string) => api(`/auth/sessions/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      showToast('That device is signed out.', 'success');
      qc.invalidateQueries({ queryKey: ['my-sessions'] });
    },
    onError,
  });
  const endOthers = useMutation({
    mutationFn: () => api<{ count: number }>('/auth/sessions/end-others', { body: {} }),
    onSuccess: (r) => {
      showToast(r.count ? `Signed out on ${r.count} other device${r.count === 1 ? '' : 's'}.` : 'No other devices were signed in.', 'success');
      qc.invalidateQueries({ queryKey: ['my-sessions'] });
    },
    onError,
  });

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Your account"
        title="Sign-in & security"
        intro="Your positions, your password, and the phones and computers where you are signed in."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <Panel
          title="Where you're signed in"
          className="dash-rise"
          style={{ ['--i' as string]: 1 }}
          action={
            others.length > 0 && (
              <button
                onClick={() => endOthers.mutate()}
                disabled={endOthers.isPending}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-kfm-navy-ink transition-colors hover:border-kfm-navy-ink disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" /> <span className="sm:hidden">Sign out others</span>
                <span className="hidden sm:inline">Sign out all others</span>
              </button>
            )
          }
        >
          {sessions.isLoading ? (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <Skeleton key={i} className="h-16 !rounded-2xl" />
              ))}
            </div>
          ) : sessions.isError ? (
            <p className="text-sm text-slate-500">Could not load your devices. Refresh the page to try again.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {list.map((s) => {
                const Icon = isPhone(s.device) ? Smartphone : Laptop;
                return (
                  <li key={s.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-kfm-blue-mist text-kfm-blue">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 font-semibold text-kfm-navy-ink">
                        {s.device}
                        {s.current && <StatusPill tone="green">This device</StatusPill>}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {s.current ? 'Active now' : when(s.lastActiveAt)} · signed in{' '}
                        {new Date(s.signedInAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}
                      </p>
                    </div>
                    {!s.current && (
                      <button
                        onClick={() => endOne.mutate(s.id)}
                        disabled={endOne.isPending}
                        className="shrink-0 rounded-full px-3 py-2 text-sm font-semibold text-slate-500 transition-colors hover:bg-slate-50 hover:text-kfm-navy-ink disabled:opacity-60"
                      >
                        Sign out
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-5 rounded-2xl bg-[#F3F6FA] px-4 py-3 text-sm leading-relaxed text-slate-600">
            Don't recognise a device? Sign it out, then change your password.
          </p>
        </Panel>

        <div className="space-y-6">
          <Positions />

          <Panel title="Password" className="dash-rise" style={{ ['--i' as string]: 2 }}>
            <p className="text-sm leading-relaxed text-slate-600">
              Changing it signs you out everywhere else. A short sentence is easy to remember and hard to guess.
            </p>
            <Link
              to={PORTAL.choosePassword}
              className="btn-main mt-5 inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold"
            >
              <KeyRound className="h-4 w-4" /> Change password <ArrowRight className="h-4 w-4" />
            </Link>
          </Panel>

          <Panel title="How your account is protected" className="dash-rise" style={{ ['--i' as string]: 3 }}>
            <ul className="space-y-4 text-sm leading-relaxed text-slate-600">
              <li className="flex gap-3">
                <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-kfm-blue" />
                <span>
                  We email <strong className="font-semibold text-kfm-navy-ink">{user?.email}</strong> whenever your account is opened on a new device.
                </span>
              </li>
              <li className="flex gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-kfm-blue" />
                <span>After 5 wrong passwords your account pauses for 15 minutes, so nobody can keep guessing.</span>
              </li>
              <li className="flex gap-3">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-kfm-blue" />
                <span>Passwords found in leaks from other websites are refused.</span>
              </li>
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
};

/** The positions this worker holds, and a form to ask the System Admin to join another team. */
const Positions = () => {
  const { user, applyForPosition, withdrawPositionRequest } = useAuth();
  const { showToast } = useApp();
  const held = user?.roles ?? (user?.role ? [user.role] : []);
  const choices = EXTRA_ROLE_CHOICES.filter((r) => !held.includes(r));
  const [wanted, setWanted] = useState<Role | ''>('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const request = user?.roleRequest;
  const isAdmin = held.includes(ROLES.SYSTEM_ADMIN);

  const run = async (job: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await job();
      showToast(done, 'success');
      setWanted('');
      setNote('');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Something went wrong.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title="Your positions" className="dash-rise" style={{ ['--i' as string]: 2 }}>
      <ul className="flex flex-wrap gap-2">
        {held.map((r, i) => (
          <li key={r}>
            <StatusPill tone={i === 0 ? 'blue' : 'neutral'}>
              {TEAM_NAME[r]}
              {i === 0 && held.length > 1 ? ' (main)' : ''}
            </StatusPill>
          </li>
        ))}
      </ul>

      {request ? (
        <div className="mt-5 rounded-2xl bg-[#F3F6FA] px-4 py-3 text-sm leading-relaxed text-slate-600">
          <p>
            You asked to also join the <strong className="font-semibold text-kfm-navy-ink">{TEAM_NAME[request.role]}</strong>. The System Admin will accept or
            decline it, and you will get an email.
          </p>
          <button
            onClick={() => run(withdrawPositionRequest, 'Request withdrawn.')}
            disabled={busy}
            className="mt-2 text-sm font-semibold text-kfm-blue hover:text-kfm-navy-ink disabled:opacity-60"
          >
            Withdraw the request
          </button>
        </div>
      ) : choices.length > 0 ? (
        <form
          className="mt-5 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!wanted) return;
            run(() => applyForPosition(wanted, note.trim() || undefined), 'Request sent to the System Admin.');
          }}
        >
          <p className="text-sm leading-relaxed text-slate-600">
            Serve on another team as well? Ask here and the System Admin decides.
            {isAdmin && (
              <>
                {' '}
                As System Admin you can also add yourself on{' '}
                <Link to="/dashboard/workers" className="font-semibold text-kfm-blue hover:text-kfm-navy-ink">
                  Worker Accounts
                </Link>
                .
              </>
            )}
          </p>
          <label className="block">
            <span className="sr-only">Team to join</span>
            <select required className={fieldCls} value={wanted} onChange={(e) => setWanted(e.target.value as Role)}>
              <option value="">Choose a team…</option>
              {choices.map((r) => (
                <option key={r} value={r}>
                  {TEAM_NAME[r]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="sr-only">A short note (optional)</span>
            <textarea
              rows={2}
              maxLength={500}
              className={fieldCls}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="A short note (optional): why, or how you will help"
            />
          </label>
          <button
            type="submit"
            disabled={!wanted || busy}
            className="btn-main inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold disabled:opacity-50"
          >
            <Send className="h-4 w-4" /> Apply
          </button>
        </form>
      ) : (
        <p className="mt-5 flex gap-2 text-sm text-slate-600">
          <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-kfm-blue" /> You already serve on every team.
        </p>
      )}
    </Panel>
  );
};
