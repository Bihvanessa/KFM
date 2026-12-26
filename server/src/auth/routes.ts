import { Hono } from 'hono';
import { z } from 'zod';
import { db } from '../db.js';
import { config } from '../config.js';
import { audit, clientIp, fail, limiter } from '../http.js';
import { EXTRA_ROLE_CHOICES, type Role } from '@kfm/shared';
import { DB_ROLE, ROLE_LABEL, publicUser, rolesOf } from '../roles.js';
import { sendNewDeviceAlert, sendPasswordChanged, sendPositionRequest, sendResetLink } from '../mail.js';
import { hashPassword, newPasswordProblem, verifyPassword } from './password.js';
import { describeDevice, deviceHash, rememberDevice } from './device.js';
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

  // Is this a phone or computer they've used before?
  const device = deviceHash(c);
  const isNewDevice = !user.knownDevices.includes(device);
  const deviceName = describeDevice(c.req.header('user-agent'));
  const now = new Date();

  const fresh = await db.user.update({
    where: { id: user.id },
    data: {
      failedLoginCount: 0,
      lockedUntil: null,
      lastLoginAt: now,
      ...(isNewDevice ? { knownDevices: rememberDevice(user.knownDevices, device) } : {}),
    },
  });
  await startSession(c, fresh);
  await audit(fresh, 'Signed in', 'Sign-in', `${deviceName}${isNewDevice ? ' (new device)' : ''} · ${clientIp(c)}`);
  // Warn them by email, except on the very first sign-in (they just received their login details).
  if (isNewDevice && user.lastLoginAt) sendNewDeviceAlert(fresh, deviceName, now).catch(() => {});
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

/* ───────── Where am I signed in? ───────── */
authRoutes.get('/sessions', requireAuth, async (c) => {
  const current = c.get('session').id;
  const sessions = await db.session.findMany({ where: { userId: c.get('user').id }, orderBy: { lastSeenAt: 'desc' } });
  return c.json({
    sessions: sessions.map((s) => ({
      id: s.id,
      device: describeDevice(s.userAgent),
      signedInAt: s.createdAt,
      lastActiveAt: s.lastSeenAt,
      current: s.id === current,
    })),
  });
});

/* Sign out one other device (e.g. a phone that was lost or shared) */
authRoutes.delete('/sessions/:id', requireAuth, async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');
  if (id === c.get('session').id) return fail(c, 400, 'Use "Sign out" for this device.');
  const { count } = await db.session.deleteMany({ where: { id, userId: user.id } }); // only their own
  if (!count) return fail(c, 404, 'That device is already signed out.');
  await audit(user, 'Signed out a device', 'Account', 'From the sign-in & security page');
  return c.json({ ok: true });
});

/* Sign out everywhere except here */
authRoutes.post('/sessions/end-others', requireAuth, async (c) => {
  const user = c.get('user');
  const { count } = await endAllSessions(user.id, c.get('session').id);
  if (count) await audit(user, 'Signed out other devices', 'Account', `${count} device${count === 1 ? '' : 's'}`);
  return c.json({ ok: true, count });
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
    // 400, not 401: a 401 tells the website the session has ended
    return fail(c, 400, 'Your current password is not correct.');
  }
  const problem = await newPasswordProblem(newPassword, user);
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

/* ───────── Apply for another position (e.g. the System Admin also joining the Media Team) ───────── */
const extraRole = z.enum(EXTRA_ROLE_CHOICES as [Role, ...Role[]]);

authRoutes.post('/position-request', requireAuth, async (c) => {
  const user = c.get('user');
  if (user.mustChangePassword) return fail(c, 403, 'Choose your own password first.');
  const body = z
    .object({ role: extraRole, note: z.string().trim().max(500).optional() })
    .safeParse(await c.req.json().catch(() => null));
  if (!body.success) return fail(c, 400, 'Choose the position you would like to join.');
  const wanted = DB_ROLE[body.data.role];
  if (rolesOf(user).includes(wanted)) return fail(c, 409, 'You already hold this position.');
  if (user.roleRequest) return fail(c, 409, 'You already have a request waiting. Withdraw it first to ask for another position.');

  const updated = await db.user.update({
    where: { id: user.id },
    data: { roleRequest: wanted, roleRequestNote: body.data.note || null, roleRequestedAt: new Date() },
  });
  await audit(updated, 'Applied for a position', 'Account', body.data.role);
  // Tell the System Admins (an email that fails to send doesn't stop the request)
  const admins = await db.user.findMany({ where: { role: 'SYSTEM_ADMIN', status: 'ACTIVE', NOT: { id: user.id } } });
  for (const a of admins) sendPositionRequest(a, { name: user.name, role: ROLE_LABEL[user.role] }, body.data.role, body.data.note ?? '').catch(() => {});
  return c.json({ user: publicUser(updated) });
});

authRoutes.delete('/position-request', requireAuth, async (c) => {
  const user = c.get('user');
  if (!user.roleRequest) return c.json({ user: publicUser(user) });
  const updated = await db.user.update({ where: { id: user.id }, data: { roleRequest: null, roleRequestNote: null, roleRequestedAt: null } });
  await audit(updated, 'Withdrew a position request', 'Account', ROLE_LABEL[user.roleRequest]);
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
  const problem = await newPasswordProblem(body.data.newPassword, record.user);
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
