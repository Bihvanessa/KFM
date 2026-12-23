/**
 * Addresses of the workers' sign-in pages.
 *
 * Deliberately not linked anywhere on the public website and not "/login" (the first address bots
 * try). Workers get it in their welcome email and bookmark it. This only keeps the page out of
 * sight: the real protection is on the server (lockout, rate limits, leak checks, sessions).
 * Change it here and both the website and the emails follow.
 */
const BASE = '/team-portal';

export const PORTAL = {
  signIn: BASE,
  forgot: `${BASE}?forgot=1`,
  choosePassword: `${BASE}/password`,
  resetPassword: `${BASE}/reset-password`,
} as const;
