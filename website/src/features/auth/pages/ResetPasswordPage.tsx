import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PORTAL } from '@kfm/shared';
import { useAuth } from '@/app/auth';
import { ApiError } from '@/lib/api';
import { SubmitButton, useSubmitStatus } from '@/components/ui/buttons';
import { Field } from '@/features/dashboard/ui/kit';
import { AuthHeading, AuthShell, FormError, PasswordChecklist, PasswordInput } from '@/features/auth/components/AuthShell';

/** Opened from the "Set a new password" email. */
export const ResetPasswordPage = () => {
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [token] = useState(() => params.get('token') ?? '');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [status, run] = useSubmitStatus();

  // Remove the secret link from the address bar and browser history straight away
  useEffect(() => {
    if (params.get('token')) window.history.replaceState(null, '', PORTAL.resetPassword);
  }, [params]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (next !== confirm) return setError('The two passwords are not the same.');
    run(
      () => resetPassword(token, next),
      () => navigate(PORTAL.signIn, { replace: true, state: { notice: 'Your new password is saved. Sign in with it now.' } }),
    ).catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.'));
  };

  if (!token) {
    return (
      <AuthShell back={{ to: PORTAL.signIn, label: 'Back to sign in' }}>
        <AuthHeading title="This link is not complete">Open the link from your email again, or ask for a new one.</AuthHeading>
        <Link to={PORTAL.forgot} className="btn-main mt-8 inline-flex h-12 items-center rounded-full px-6 text-sm font-semibold">
          Send me a new link
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell back={{ to: PORTAL.signIn, label: 'Back to sign in' }}>
      <AuthHeading title="Choose a new password">You'll use it the next time you sign in. Other devices will be signed out.</AuthHeading>
      <form onSubmit={submit} className="dash-rise mt-8 space-y-5" style={{ ['--i' as string]: 1 }}>
        {error && (
          <FormError>
            {error}
            {/expired|used|invalid/i.test(error) && (
              <>
                {' '}
                <Link to={PORTAL.forgot} className="underline">
                  Get a new link
                </Link>
              </>
            )}
          </FormError>
        )}
        <Field label="New password" htmlFor="new">
          <PasswordInput id="new" value={next} onChange={setNext} autoComplete="new-password" placeholder="Choose a password" />
        </Field>
        <Field label="Type it again" htmlFor="confirm">
          <PasswordInput id="confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" placeholder="The same password" />
        </Field>
        <PasswordChecklist password={next} confirm={confirm} />
        <SubmitButton status={status} doneLabel="Saved" shrink={false} className="w-full">
          Save new password
        </SubmitButton>
      </form>
    </AuthShell>
  );
};
