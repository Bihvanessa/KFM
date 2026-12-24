import { Hono } from 'hono';
import { z } from 'zod';
import type { Permission } from '@kfm/shared';
import { config } from '../config.js';
import { fail, limiter } from '../http.js';
import { hasPermission } from '../roles.js';
import { requirePermission, type AuthVars } from '../auth/guard.js';
import { readBody, isResponse } from '../content/shared.js';
import { uploadTicket } from './cloudinary.js';

/** What each upload is for, and the role that may upload it. Each goes in its own folder in Cloudinary. */
const PURPOSES: Record<string, { perm: Permission; videos?: boolean }> = {
  sermons: { perm: 'sermons.manage' },
  events: { perm: 'events.manage' },
  highlights: { perm: 'highlights.manage' },
  gallery: { perm: 'gallery.manage', videos: true },
  staff: { perm: 'staff.manage' },
};

const perUser = limiter(300, 3_600_000); // a big service gallery fits easily

export const uploadRoutes = new Hono<AuthVars>();

/* Is uploading set up? (The dashboard says so plainly when it isn't.) */
uploadRoutes.get('/', requirePermission('dashboard.view'), (c) => c.json({ ready: config.cloudinary.ready }));

/* A one-time permission to upload one file straight to the church's Cloudinary account */
uploadRoutes.post('/sign', requirePermission('sermons.manage', 'events.manage', 'highlights.manage', 'gallery.manage', 'staff.manage'), async (c) => {
  if (!config.cloudinary.ready) return fail(c, 400, 'Photo uploads are not switched on yet. Ask the System Admin to add the Cloudinary keys.', { code: 'UPLOAD_NOT_READY' });
  const user = c.get('user');
  const body = await readBody(c, z.object({ purpose: z.enum(Object.keys(PURPOSES) as [string, ...string[]]), kind: z.enum(['image', 'video']) }));
  if (isResponse(body)) return body;
  const rule = PURPOSES[body.purpose]!;
  if (!hasPermission(user.role, rule.perm)) return fail(c, 403, "Your role can't upload pictures here.");
  if (body.kind === 'video' && !rule.videos) return fail(c, 400, 'Only photos can be added here.');
  const wait = perUser.hit(user.id);
  if (wait) return fail(c, 429, `That's a lot of uploads at once. Try again in ${Math.ceil(wait / 60)} minutes.`);
  return c.json(uploadTicket(body.kind, body.purpose));
});
