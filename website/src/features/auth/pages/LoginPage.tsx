import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { PORTAL } from '@kfm/shared';
import { useAuth } from '@/app/auth';
import { ApiError } from '@/lib/api';
import { SubmitButton, useSubmitStatus } from '@/components/ui/buttons';
import { Field, fieldCls } from '@/features/dashboard/ui/kit';
import { AuthHeading, AuthShell, FormError, PasswordInput } from '@/features/auth/components/AuthShell';

/** Only on your own computer while developing (never in the live site): quick test logins. */
const TEST_ACCOUNTS = import.meta.env.DEV
  ? [
      ['Media Team', 'media@kfm.test'],
      ['Secretariat', 'secretary@kfm.test'],
      ['Pastoral Care', 'pastoral@kfm.test'],
      ["Lead Pastor's Office", 'pastor@kfm.test'],
      ['Treasury', 'treasurer@kfm.test'],
      ['System Admin', 'admin@kfm.test'],
    ]
  : [];
const TEST_PASSWORD = import.meta.env.DEV ? 'Test-Church-2026' : '';

export const LoginPage = () => {
  const { status: authStatus, user, signIn, forgotPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<'signin' | 'forgot'>(params.get('forgot') ? 'forgot' : 'signin');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [status, run] = useSubmitStatus();

  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotDone, setForgotDone] = useState('');
  const [forgotStatus, runForgot] = useSubmitStatus();

  const notice = (location.state as { notice?: string } | null)?.notice;
  const from = (location.state as { from?: string } | null)?.from;

  // Already signed in (e.g. pressed Back): go straight to the right place
  if (authStatus === 'signedIn' && user && status === 'idle') {
    return <Navigate to={user.mustChangePassword ? PORTAL.choosePassword : from || '/dashboard'} replace />;
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    let signedIn: Awaited<ReturnType<typeof signIn>> | null = null;
    run(
      async () => {
        signedIn = await signIn(email, password);
      },
      () => navigate(signedIn?.mustChangePassword ? PORTAL.choosePassword : from || '/dashboard', { replace: true }),
    ).catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.'));
  };

  const submitForgot = (e: FormEvent) => {
    e.preventDefault();
    let message = '';
    runForgot(
      async () => {
        message = await forgotPassword(forgotEmail);
      },
      () => setForgotDone(message),
    ).catch((err: unknown) => setForgotDone(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.'));
  };

  if (mode === 'forgot') {
    return (
      <AuthShell>
        {forgotDone ? (
          <div className="dash-rise text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-kfm-navy-ink text-white">
              <MailCheck className="h-7 w-7" />
            </span>
            <h2 className="mt-6 font-display text-[2.2rem] leading-tight text-kfm-navy-ink">Check your email</h2>
            <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-slate-500">{forgotDone}</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">The link works for one hour. Check your spam folder if you don't see it.</p>
            <button
              onClick={() => {
                setMode('signin');
                setForgotDone('');
              }}
              className="btn-main mt-8 inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold"
            >
              <ArrowLeft className="h-4 w-4" /> Back to sign in
            </button>
          </div>
        ) : (
          <>
            <AuthHeading title="Forgot your password?">Type the email you sign in with. We'll send you a link to choose a new password.</AuthHeading>
            <form onSubmit={submitForgot} className="dash-rise mt-8 space-y-5" style={{ ['--i' as string]: 1 }}>
              <Field label="Email" htmlFor="forgot-email">
                <input id="forgot-email" type="email" required autoComplete="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} placeholder="you@email.com" className={fieldCls} />
              </Field>
              <SubmitButton status={forgotStatus} doneLabel="Sent" shrink={false} className="w-full">
                Send me a link
              </SubmitButton>
              <button type="button" onClick={() => setMode('signin')} className="mx-auto flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-kfm-navy-ink">
                <ArrowLeft className="h-4 w-4" /> Back to sign in
              </button>
            </form>
          </>
        )}
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <AuthHeading title="Welcome back.">Sign in with the email and password you received from the church.</AuthHeading>

      <form onSubmit={submit} className="dash-rise mt-8 space-y-5" style={{ ['--i' as string]: 1 }} noValidate={false}>
        {notice && !error && <p className="rounded-2xl bg-[#E8F6F0] px-4 py-3 text-sm font-medium text-[#17805A]">{notice}</p>}
        <FormError>{error}</FormError>
        <Field label="Email" htmlFor="email">
          <input id="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className={fieldCls} />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          hint={
            <button type="button" onClick={() => { setMode('forgot'); setForgotEmail(email); }} className="font-semibold text-kfm-blue hover:text-kfm-navy-ink">
              Forgot password?
            </button>
          }
        >
          <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="current-password" />
        </Field>
        <SubmitButton status={status} doneLabel="Welcome" shrink={false} className="w-full">
          Sign in
        </SubmitButton>
      </form>

      <p className="dash-rise mt-8 text-center text-[13px] leading-relaxed text-slate-400" style={{ ['--i' as string]: 2 }}>
        No account yet? Accounts are created by the church's System Admin.
      </p>

      {TEST_ACCOUNTS.length > 0 && (
        <div className="mt-8 rounded-[20px] border border-dashed border-slate-300 p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Test accounts · only on this computer</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {TEST_ACCOUNTS.map(([team, mail]) => (
              <button
                key={mail}
                type="button"
                onClick={() => {
                  setEmail(mail!);
                  setPassword(TEST_PASSWORD);
                }}
                className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-kfm-navy-ink hover:text-white"
              >
                {team}
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthShell>
  );
};
