import { Hono } from 'hono';
import { z } from 'zod';
import type { Role as DbRole } from '@prisma/client';
import { DEPARTMENTS, ROLES, type Role } from '@kfm/shared';
import { db } from '../db.js';
import { config } from '../config.js';
import { audit, fail } from '../http.js';
import { DB_ROLE, ROLE_LABEL } from '../roles.js';
import { sendWelcome } from '../mail.js';
import { generateTempPassword, hashPassword } from '../auth/password.js';
import { endAllSessions } from '../auth/session.js';
import { requirePermission, type AuthVars } from '../auth/guard.js';

const DAY = 86_400_000;

/** Default department shown for each role (the admin can type another). */
const DEFAULT_DEPARTMENT: Record<DbRole, string> = {
  MEDIA: DEPARTMENTS.MEDIA,
  SECRETARY: DEPARTMENTS.SECRETARIAT,
  ASSISTANT_PASTOR: DEPARTMENTS.PASTORAL,
  SENIOR_PASTOR: DEPARTMENTS.EXECUTIVE,
  TREASURER: DEPARTMENTS.FINANCE,
  SYSTEM_ADMIN: DEPARTMENTS.ADMIN,
};

const roleLabel = z.enum(Object.values(ROLES) as [Role, ...Role[]]);

const listItem = (u: {
  id: string; name: string; email: string; phone: string | null; role: DbRole; department: string; status: string;
  lastLoginAt: Date | null; createdAt: Date; mustChangePassword: boolean; lockedUntil: Date | null;
}) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: ROLE_LABEL[u.role],
  department: u.department,
  status: u.status,
  lastLoginAt: u.lastLoginAt,
  createdAt: u.createdAt,
  waitingForFirstSignIn: u.mustChangePassword,
  locked: !!u.lockedUntil && u.lockedUntil > new Date(),
});

async function issueTempPassword(userId: string) {
  const temp = generateTempPassword();
  await db.user.update({
    where: { id: userId },
    data: {
      passwordHash: await hashPassword(temp),
      mustChangePassword: true,
      tempPasswordExpiresAt: new Date(Date.now() + config.tempPasswordDays * DAY),
      failedLoginCount: 0,
      lockedUntil: null,
    },
  });
  await endAllSessions(userId);
  return temp;
}

export const workerRoutes = new Hono<AuthVars>();
workerRoutes.use('*', requirePermission('workers.manage'));
// A worker id is always 24 hex characters; anything else can't be a worker (and must not reach the database as an id)
workerRoutes.on(['PATCH', 'DELETE', 'POST'], ['/:id', '/:id/*'], async (c, next) => {
  if (!/^[a-f0-9]{24}$/i.test(c.req.param('id') ?? '')) return fail(c, 404, 'Worker not found.');
  await next();
});

/* List */
workerRoutes.get('/', async (c) => {
  const [users, open] = await Promise.all([
    db.user.findMany({ orderBy: [{ status: 'asc' }, { name: 'asc' }] }),
    db.session.findMany({ where: { expiresAt: { gt: new Date() } }, select: { userId: true } }),
  ]);
  const devices = new Map<string, number>();
  for (const s of open) devices.set(s.userId, (devices.get(s.userId) ?? 0) + 1);
  return c.json({ workers: users.map((u) => ({ ...listItem(u), signedInDevices: devices.get(u.id) ?? 0 })) });
});

/* Sign a worker out on every device at once (lost phone, someone leaving, a suspicious sign-in) */
workerRoutes.post('/:id/sign-out', async (c) => {
  const admin = c.get('user');
  const target = await db.user.findUnique({ where: { id: c.req.param('id') } });
  if (!target) return fail(c, 404, 'Worker not found.');
  const keep = target.id === admin.id ? c.get('session').id : undefined; // don't sign yourself out of this page
  const { count } = await endAllSessions(target.id, keep);
  await audit(admin, 'Signed worker out everywhere', target.name, `${count} device${count === 1 ? '' : 's'} signed out`);
  return c.json({ ok: true, count });
});

/* Add a worker: account is active at once and the login details go to their email */
workerRoutes.post('/', async (c) => {
  const admin = c.get('user');
  const body = z
    .object({
      name: z.string().trim().min(2).max(100),
      email: z.string().trim().toLowerCase().email().max(200),
      phone: z.string().trim().max(40).optional(),
      role: roleLabel,
      department: z.string().trim().max(80).optional(),
    })
    .safeParse(await c.req.json().catch(() => null));
  if (!body.success) return fail(c, 400, 'Check the name, email and role.');
  const { name, email, phone, role, department } = body.data;
  const dbRole = DB_ROLE[role];

  if (await db.user.findUnique({ where: { email } })) return fail(c, 409, 'A worker with this email already exists.');

  const user = await db.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      role: dbRole,
      department: department || DEFAULT_DEPARTMENT[dbRole],
      status: 'ACTIVE',
      approvedAt: new Date(),
    },
  });
  const temp = await issueTempPassword(user.id);
  let emailed = true;
  await sendWelcome(user, role, temp).catch(() => (emailed = false));
  await audit(admin, 'Added worker', name, `${role} · login details emailed to ${email}`);
  const fresh = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  return c.json({ worker: listItem(fresh), emailed }, 201);
});

/* Change role, or remove / restore access */
workerRoutes.patch('/:id', async (c) => {
  const admin = c.get('user');
  const body = z
    .object({ role: roleLabel.optional(), status: z.enum(['ACTIVE', 'INACTIVE']).optional(), department: z.string().trim().max(80).optional() })
    .safeParse(await c.req.json().catch(() => null));
  if (!body.success) return fail(c, 400, 'Nothing to change.');
  const target = await db.user.findUnique({ where: { id: c.req.param('id') } });
  if (!target) return fail(c, 404, 'Worker not found.');

  const newRole = body.data.role ? DB_ROLE[body.data.role] : undefined;
  const losingAdmin = target.role === 'SYSTEM_ADMIN' && ((newRole && newRole !== 'SYSTEM_ADMIN') || body.data.status === 'INACTIVE');
  if (losingAdmin) {
    if (target.id === admin.id) return fail(c, 409, "You can't remove your own admin access. Ask another System Admin.");
    const admins = await db.user.count({ where: { role: 'SYSTEM_ADMIN', status: 'ACTIVE' } });
    if (admins <= 1) return fail(c, 409, 'There must always be at least one System Admin.');
  }

  const updated = await db.user.update({
    where: { id: target.id },
    data: {
      ...(newRole ? { role: newRole, department: body.data.department || DEFAULT_DEPARTMENT[newRole] } : {}),
      ...(body.data.status ? { status: body.data.status } : {}),
    },
  });
  // A new role or removed access takes effect immediately: sign them out everywhere.
  if ((newRole && newRole !== target.role) || body.data.status === 'INACTIVE') await endAllSessions(target.id);

  const what = [
    newRole && newRole !== target.role ? `role ${ROLE_LABEL[target.role]} → ${ROLE_LABEL[newRole]}` : '',
    body.data.status && body.data.status !== target.status ? (body.data.status === 'INACTIVE' ? 'access removed' : 'access restored') : '',
  ]
    .filter(Boolean)
    .join(', ');
  await audit(admin, 'Updated worker', target.name, what || 'No change');
  return c.json({ worker: listItem(updated) });
});

/*
 * Delete an account for good. Two steps on purpose: access must already be removed,
 * so nobody is deleted by one wrong click. The activity log keeps their name.
 */
workerRoutes.delete('/:id', async (c) => {
  const admin = c.get('user');
  const target = await db.user.findUnique({ where: { id: c.req.param('id') } });
  if (!target) return fail(c, 404, 'Worker not found.');
  if (target.id === admin.id) return fail(c, 409, "You can't delete your own account.");
  if (target.status === 'ACTIVE') return fail(c, 409, 'Remove their access first, then delete the account.');
  await db.user.delete({ where: { id: target.id } }); // sessions and reset links go with it
  await audit(admin, 'Deleted worker account', target.name, `${ROLE_LABEL[target.role]} · ${target.email}`);
  return c.json({ ok: true });
});

/* Send a new temporary password (e.g. the worker lost the first email) */
workerRoutes.post('/:id/new-password', async (c) => {
  const admin = c.get('user');
  const target = await db.user.findUnique({ where: { id: c.req.param('id') } });
  if (!target) return fail(c, 404, 'Worker not found.');
  if (target.status !== 'ACTIVE') return fail(c, 409, 'Restore their access first.');
  const temp = await issueTempPassword(target.id);
  let emailed = true;
  await sendWelcome(target, ROLE_LABEL[target.role], temp).catch(() => (emailed = false));
  await audit(admin, 'Sent new password', target.name, `Emailed to ${target.email}`);
  return c.json({ ok: true, emailed });
});
