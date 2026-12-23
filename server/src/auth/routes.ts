import { Hono } from 'hono';
import { z } from 'zod';
import { db } from '../db.js';
import { config } from '../config.js';
import { audit, clientIp, fail, limiter } from '../http.js';
import { publicUser } from '../roles.js';
import { sendPasswordChanged, sendResetLink } from '../mail.js';
import { hashPassword, passwordProblem, verifyPassword } from './password.js';
import { endAllSessions, endSession, newToken, readSession, sha256, startSession } from './session.js';
import { requireAuth, type AuthVars } from './guard.js';

const MIN = 60_000;
const loginByIp = limiter(20, 15 * MIN); // many workers can share one church Wi-Fi
const forgotByIp = limiter(5, 60 * MIN);
const forgotByEmail = limiter(3, 60 * MIN);

const WRONG = 'Email or password is incorrect.';
const email = z.string().trim().toLowerCase().email().max(200);

export const authRoutes = new Hono<AuthVars>();

/* ───────── Sign in ───────── */
authRoutes.post('/login', async (c) => {
  const wait = loginByIp.hit(clientIp(c));
  if (wait) return fail(c, 429, `Too many attempts. Try again in ${Math.ceil(wait / 60)} minutes.`);

  const body = z.object({ email, password: z.string().min(1).max(200) }).safeParse(await c.req.json().catch(() => null));
  if (!body.success) return fail(c, 400, 'Enter your email and password.');
  const { email: mail, password } = body.data;

  const user = await db.user.findUnique({ where: { email: mail } });

  // Locked after too many wrong passwords
  if (user?.lockedUntil && user.lockedUntil > new Date()) {
    const mins = Math.ceil((user.lockedUntil.getTime() - Date.now()) / MIN);
    return fail(c, 423, `Too many wrong passwords. Try again in ${mins} minute${mins === 1 ? '' : 's'}, or use "Forgot password".`);
  }

  const ok = await verifyPassword(user?.passwordHash, password);
  if (!user || !ok) {
    if (user) {
      const failures = user.failedLoginCount + 1;
      const lock = failures >= config.login.maxFailures;
      await db.user.update({
        where: { id: user.id },
        data: lock ? { failedLoginCount: 0, lockedUntil: new Date(Date.now() + config.login.lockMinutes * MIN) } : { failedLoginCount: failures },
      });
      if (lock) await audit(user, 'Account locked', 'Sign-in', `${config.login.maxFailures} wrong passwords from ${clientIp(c)}`);
    }
    return fail(c, 401, WRONG);
  }

  if (user.status !== 'ACTIVE') return fail(c, 403, 'This account is not active. Please speak to the church administrator.');
  if (user.mustChangePassword && user.tempPasswordExpiresAt && user.tempPasswordExpiresAt < new Date()) {
    return fail(c, 410, 'This temporary password has expired. Use "Forgot password" to get a new one.');
  }

  const fresh = await db.user.update({
    where: { id: user.id },
    data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
  });
  await startSession(c, fresh);
  await audit(fresh, 'Signed in', 'Sign-in', `From ${clientIp(c)}`);
  return c.json({ user: publicUser(fresh) });
});

/* ───────── Sign out ───────── */
authRoutes.post('/logout', async (c) => {
  await endSession(c);
  return c.json({ ok: true });
});

/* ───────── Who am I? (the website asks this when it opens) ───────── */
authRoutes.get('/me', async (c) => {
  const found = await readSession(c);
  if (!found) return fail(c, 401, 'Not signed in.');
  c.header('Cache-Control', 'no-store');
  return c.json({ user: publicUser(found.user) });
});

/* ───────── Choose / change password (signed in) ───────── */
authRoutes.post('/password', requireAuth, async (c) => {
  const user = c.get('user');
  const body = z
    .object({ currentPassword: z.string().max(200).optional(), newPassword: z.string().max(200) })
    .safeParse(await c.req.json().catch(() => null));
  if (!body.success) return fail(c, 400, 'Enter your new password.');
  const { currentPassword, newPassword } = body.data;

  // After the first sign-in with a temporary password they've just proved it; otherwise ask again.
  if (!user.mustChangePassword && !(await verifyPassword(user.passwordHash, currentPassword ?? ''))) {
    return fail(c, 401, 'Your current password is not correct.');
  }
  const problem = passwordProblem(newPassword, user);
  if (problem) return fail(c, 400, problem);
  if (await verifyPassword(user.passwordHash, newPassword)) return fail(c, 400, 'Choose a password different from the one you were given.');

  const updated = await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(newPassword), mustChangePassword: false, tempPasswordExpiresAt: null, passwordChangedAt: new Date() },
  });
  await endAllSessions(user.id, c.get('session').id); // other devices are signed out
  await audit(updated, 'Changed password', 'Account', user.mustChangePassword ? 'Chose own password at first sign-in' : 'Password changed');
  sendPasswordChanged(updated).catch(() => {});
  return c.json({ user: publicUser(updated) });
});

/* ───────── Forgot password: email a one-time link ───────── */
authRoutes.post('/forgot', async (c) => {
  const body = z.object({ email }).safeParse(await c.req.json().catch(() => null));
  if (!body.success) return fail(c, 400, 'Enter the email you sign in with.');
  // Same answer whether or not the email exists, so nobody can test which emails are registered.
  const reply = c.json({ ok: true, message: 'If that email belongs to a worker, a link to set a new password is on its way.' });

  if (forgotByIp.hit(clientIp(c)) || forgotByEmail.hit(body.data.email)) return reply;
  const user = await db.user.findUnique({ where: { email: body.data.email } });
  if (!user || user.status !== 'ACTIVE') return reply;

  const token = newToken();
  await db.passwordResetToken.deleteMany({ where: { userId: user.id } }); // only the newest link works
  await db.passwordResetToken.create({
    data: { tokenHash: sha256(token), userId: user.id, expiresAt: new Date(Date.now() + config.resetLinkMinutes * MIN) },
  });
  await sendResetLink(user, token).catch(() => {});
  await audit(user, 'Requested password reset', 'Account', `From ${clientIp(c)}`);
  return reply;
});

/* ───────── Reset password from the emailed link ───────── */
authRoutes.post('/reset', async (c) => {
  const body = z.object({ token: z.string().min(20).max(200), newPassword: z.string().max(200) }).safeParse(await c.req.json().catch(() => null));
  if (!body.success) return fail(c, 400, 'This link is not valid.');

  const record = await db.passwordResetToken.findUnique({ where: { tokenHash: sha256(body.data.token) }, include: { user: true } });
  if (!record || record.usedAt || record.expiresAt < new Date() || record.user.status !== 'ACTIVE') {
    return fail(c, 410, 'This link has expired or was already used. Ask for a new one.');
  }
  const problem = passwordProblem(body.data.newPassword, record.user);
  if (problem) return fail(c, 400, problem);

  const user = await db.user.update({
    where: { id: record.userId },
    data: {
      passwordHash: await hashPassword(body.data.newPassword),
      mustChangePassword: false,
      tempPasswordExpiresAt: null,
      passwordChangedAt: new Date(),
      failedLoginCount: 0,
      lockedUntil: null,
    },
  });
  await db.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } });
  await endAllSessions(user.id);
  await audit(user, 'Reset password', 'Account', 'Used the emailed link');
  sendPasswordChanged(user).catch(() => {});
  return c.json({ ok: true });
});
