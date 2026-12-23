import type { MiddlewareHandler } from 'hono';
import type { Session, User } from '@prisma/client';
import type { Permission } from '@kfm/shared';
import { readSession } from './session.js';
import { fail } from '../http.js';
import { hasPermission } from '../roles.js';

export type AuthVars = { Variables: { user: User; session: Session } };

/** Any signed-in, active worker. The role always comes from the database, never from the browser. */
export const requireAuth: MiddlewareHandler<AuthVars> = async (c, next) => {
  const found = await readSession(c);
  if (!found) return fail(c, 401, 'Please sign in again.');
  c.set('user', found.user);
  c.set('session', found.session);
  await next();
};

/** Signed in AND the role holds one of these permissions. Use on every dashboard route. */
export const requirePermission =
  (...anyOf: Permission[]): MiddlewareHandler<AuthVars> =>
  async (c, next) => {
    const found = await readSession(c);
    if (!found) return fail(c, 401, 'Please sign in again.');
    // Until the temporary password is replaced, nothing else is allowed.
    if (found.user.mustChangePassword) return fail(c, 403, 'Choose your own password first.', { code: 'MUST_CHANGE_PASSWORD' });
    if (!hasPermission(found.user.role, ...anyOf)) return fail(c, 403, "Your role doesn't have access to this.");
    c.set('user', found.user);
    c.set('session', found.session);
    await next();
  };
