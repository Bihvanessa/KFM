import { Hono } from 'hono';
import { z } from 'zod';
import { db } from '../db.js';
import { fail } from '../http.js';
import { requirePermission, type AuthVars } from '../auth/guard.js';

/** Activity log (who did what, when): System Admin and Lead Pastor. Read-only: nobody can edit or delete entries. */
export const logRoutes = new Hono<AuthVars>();
logRoutes.use('*', requirePermission('logs.view'));

logRoutes.get('/', async (c) => {
  const query = z
    .object({
      q: z.string().trim().max(100).optional(),
      before: z.string().datetime().optional(),
      limit: z.coerce.number().int().min(1).max(200).default(50),
    })
    .safeParse(c.req.query());
  if (!query.success) return fail(c, 400, 'Bad search.');
  const { q, before, limit } = query.data;

  // Escape the search text so it is matched literally (no regex tricks)
  const text = q ? q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : undefined;
  const where = {
    ...(before ? { createdAt: { lt: new Date(before) } } : {}),
    ...(text
      ? {
          OR: ['userName', 'action', 'entity', 'description'].map((f) => ({ [f]: { contains: text, mode: 'insensitive' as const } })),
        }
      : {}),
  };

  const rows = await db.activityLog.findMany({ where, orderBy: { createdAt: 'desc' }, take: limit + 1 });
  const more = rows.length > limit;
  const page = rows.slice(0, limit);
  return c.json({
    logs: page.map((l) => ({
      id: l.id,
      user: l.userName,
      role: l.role,
      action: l.action,
      entity: l.entity,
      description: l.description,
      timestamp: l.createdAt,
    })),
    next: more ? page[page.length - 1]!.createdAt.toISOString() : null,
  });
});
