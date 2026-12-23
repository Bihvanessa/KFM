import { createHash, randomBytes } from 'node:crypto';
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { User } from '@prisma/client';
import { db } from '../db.js';
import { config, isProd } from '../config.js';
import { clientIp } from '../http.js';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
export const newToken = () => randomBytes(32).toString('base64url');

const lifetimeMs = (u: Pick<User, 'role'>) => (u.role === 'SYSTEM_ADMIN' ? config.session.adminHours * HOUR : config.session.days * DAY);

const writeCookie = (c: Context, token: string, maxAgeMs: number) =>
  setCookie(c, config.session.cookie, token, {
    httpOnly: true, // page scripts can't read it, so it can't be stolen by injected code
    secure: isProd, // HTTPS only in production
    sameSite: 'Lax', // not sent with requests started by other websites
    path: '/',
    maxAge: Math.floor(maxAgeMs / 1000),
  });

export async function startSession(c: Context, user: User) {
  // Signing in again on the same browser replaces its old session instead of piling up
  const previous = getCookie(c, config.session.cookie);
  if (previous) await db.session.deleteMany({ where: { tokenHash: sha256(previous) } });
  const token = newToken();
  const ttl = lifetimeMs(user);
  await db.session.create({
    data: {
      tokenHash: sha256(token),
      userId: user.id,
      userAgent: c.req.header('user-agent')?.slice(0, 300) ?? null,
      ip: clientIp(c),
      expiresAt: new Date(Date.now() + ttl),
    },
  });
  writeCookie(c, token, ttl);
}

/** The signed-in worker for this request, or null. Renews the session while it is being used. */
export async function readSession(c: Context) {
  const token = getCookie(c, config.session.cookie);
  if (!token) return null;
  const session = await db.session.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
  if (!session) return null;

  const now = Date.now();
  if (session.expiresAt.getTime() <= now || session.user.status !== 'ACTIVE') {
    await db.session.delete({ where: { id: session.id } }).catch(() => {});
    deleteCookie(c, config.session.cookie, { path: '/', secure: isProd });
    return null;
  }

  // Rolling expiry: renew at most once an hour so we don't write on every click.
  if (now - session.lastSeenAt.getTime() > HOUR) {
    const ttl = lifetimeMs(session.user);
    await db.session.update({ where: { id: session.id }, data: { lastSeenAt: new Date(now), expiresAt: new Date(now + ttl) } });
    writeCookie(c, token, ttl);
  }
  return { session, user: session.user };
}

export async function endSession(c: Context) {
  const token = getCookie(c, config.session.cookie);
  if (token) await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
  deleteCookie(c, config.session.cookie, { path: '/', secure: isProd });
}

/** Signs a worker out on every device (password change, role change, removal). */
export const endAllSessions = (userId: string, exceptSessionId?: string) =>
  db.session.deleteMany({ where: { userId, ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}) } });

/** Housekeeping: remove expired sessions and reset links. */
export const purgeExpired = async () => {
  const now = new Date();
  await db.session.deleteMany({ where: { expiresAt: { lt: now } } });
  await db.passwordResetToken.deleteMany({ where: { expiresAt: { lt: now } } });
};
