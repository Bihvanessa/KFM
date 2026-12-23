import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { PORTAL } from '@kfm/shared';
import { useAuth } from '@/app/auth';
import { ApiError } from '@/lib/api';
import { SubmitButton, useSubmitStatus } from '@/components/ui/buttons';
import { Field } from '@/features/dashboard/ui/kit';
import { AuthHeading, AuthShell, FormError, PasswordChecklist, PasswordInput } from '@/features/auth/components/AuthShell';

/** First sign-in: replace the emailed temporary password with the worker's own. Also used to change it later. */
export const ChoosePasswordPage = () => {
  const { status: authStatus, user, changePassword, signOut } = useAuth();
  const navigate = useNavigate();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [status, run] = useSubmitStatus();

  if (authStatus === 'loading') return null;
  if (authStatus === 'signedOut' || !user) return <Navigate to={PORTAL.signIn} replace />;
  const firstTime = user.mustChangePassword;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (next !== confirm) return setError('The two passwords are not the same.');
    run(
      () => changePassword(next, firstTime ? undefined : current),
      () => navigate('/dashboard', { replace: true }),
    ).catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.'));
  };

  return (
    <AuthShell back={firstTime ? { to: '/', label: 'Back to the website' } : { to: '/dashboard/account', label: 'Back to sign-in & security' }}>
      <AuthHeading title={firstTime ? `Welcome, ${user.name.split(' ')[0]}.` : 'Change your password'}>
        {firstTime
          ? 'Before you start, choose your own password. The one in the email was only temporary.'
          : 'Other devices will be signed out after the change.'}
      </AuthHeading>

      <form onSubmit={submit} className="dash-rise mt-8 space-y-5" style={{ ['--i' as string]: 1 }}>
        <FormError>{error}</FormError>
        {/* Hidden username helps phones save the new password with the right email */}
        <input type="email" autoComplete="username" value={user.email} readOnly hidden />
        {!firstTime && (
          <Field label="Current password" htmlFor="current">
            <PasswordInput id="current" value={current} onChange={setCurrent} autoComplete="current-password" />
          </Field>
        )}
        <Field label="New password" htmlFor="new">
          <PasswordInput id="new" value={next} onChange={setNext} autoComplete="new-password" placeholder="Choose a password" />
        </Field>
        <Field label="Type it again" htmlFor="confirm">
          <PasswordInput id="confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" placeholder="The same password" />
        </Field>
        <PasswordChecklist password={next} confirm={confirm} />
        <SubmitButton status={status} doneLabel="Saved" shrink={false} className="w-full">
          {firstTime ? 'Save and continue' : 'Change password'}
        </SubmitButton>
        {firstTime && (
          <button
            type="button"
            onClick={async () => {
              await signOut();
              navigate(PORTAL.signIn, { replace: true });
            }}
            className="mx-auto block text-sm font-semibold text-slate-500 hover:text-kfm-navy-ink"
          >
            Not you? Sign out
          </button>
        )}
      </form>
    </AuthShell>
  );
};
