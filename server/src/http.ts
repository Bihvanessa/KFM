import type { Context, MiddlewareHandler } from 'hono';
import { getConnInfo } from '@hono/node-server/conninfo';
import type { User } from '@prisma/client';
import { config } from './config.js';
import { db } from './db.js';
import { ROLE_LABEL } from './roles.js';

/** The visitor's IP address (from the proxy header only when we sit behind one). */
export function clientIp(c: Context): string {
  if (config.trustProxy) {
    const fwd = c.req.header('x-forwarded-for')?.split(',')[0]?.trim();
    if (fwd) return fwd;
  }
  try {
    return getConnInfo(c).remote.address ?? 'unknown';
  } catch {
    return 'unknown';
  }
}

/** Plain-language error the website can show as-is. */
export const fail = (c: Context, status: 400 | 401 | 403 | 404 | 409 | 410 | 423 | 429, message: string, extra: Record<string, unknown> = {}) =>
  c.json({ error: message, ...extra }, status);

/**
 * Blocks change requests that don't come from our own website (cross-site request forgery).
 * Browsers always send Origin on POST/PATCH/DELETE; we also insist on JSON bodies.
 */
export const sameOriginOnly: MiddlewareHandler = async (c, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(c.req.method)) {
    const origin = c.req.header('origin')?.replace(/\/$/, '');
    if (!origin || !config.allowedOrigins.includes(origin)) return fail(c, 403, 'This request was blocked.');
    const type = c.req.header('content-type') ?? '';
    if (c.req.method !== 'DELETE' && !type.includes('application/json')) return fail(c, 400, 'Send the request as JSON.');
  }
  await next();
};

/** Small in-memory limiter: at most `max` attempts per key in `windowMs`. Enough for one server. */
export function limiter(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  }, windowMs).unref();

  return {
    /** Returns seconds to wait when over the limit, otherwise 0 (and counts the attempt). */
    hit(key: string): number {
      const now = Date.now();
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        hits.set(key, { count: 1, resetAt: now + windowMs });
        return 0;
      }
      entry.count += 1;
      return entry.count > max ? Math.ceil((entry.resetAt - now) / 1000) : 0;
    },
  };
}

/** Writes to the activity log (who did what, when). */
export const audit = (actor: Pick<User, 'id' | 'name' | 'role'> | null, action: string, entity: string, description: string) =>
  db.activityLog
    .create({
      data: {
        userId: actor?.id ?? null,
        userName: actor?.name ?? 'System',
        role: actor ? ROLE_LABEL[actor.role] : 'System',
        action,
        entity,
        description,
      },
    })
    .catch((err) => console.error('[audit] could not write log', err));
