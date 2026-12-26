import { Hono } from 'hono';
import { z } from 'zod';
import type { Role as DbRole } from '@prisma/client';
import { DEPARTMENTS, EXTRA_ROLE_CHOICES, ROLES, type Role } from '@kfm/shared';
import { db } from '../db.js';
import { config } from '../config.js';
import { audit, fail } from '../http.js';
import { DB_ROLE, ROLE_LABEL, rolesOf } from '../roles.js';
import { sendPositionAnswer, sendWelcome } from '../mail.js';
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

const extraRole = z.enum(EXTRA_ROLE_CHOICES as [Role, ...Role[]]);

const listItem = (u: {
  id: string; name: string; email: string; phone: string | null; role: DbRole; department: string; status: string;
  lastLoginAt: Date | null; createdAt: Date; mustChangePassword: boolean; lockedUntil: Date | null;
  extraRoles: DbRole[]; roleRequest: DbRole | null; roleRequestNote: string | null; roleRequestedAt: Date | null;
}) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: ROLE_LABEL[u.role],
  /** Other positions they also hold */
  extraRoles: u.extraRoles.filter((r) => r !== u.role).map((r) => ROLE_LABEL[r]),
  /** A position they applied for, waiting for an answer */
  roleRequest: u.roleRequest ? { role: ROLE_LABEL[u.roleRequest], note: u.roleRequestNote ?? '', at: u.roleRequestedAt } : null,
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
      /** Other teams they also serve on, chosen when they are registered */
      extraRoles: z.array(extraRole).max(EXTRA_ROLE_CHOICES.length).optional(),
      department: z.string().trim().max(80).optional(),
    })
    .safeParse(await c.req.json().catch(() => null));
  if (!body.success) return fail(c, 400, 'Check the name, email and role.');
  const { name, email, phone, role, department } = body.data;
  const dbRole = DB_ROLE[role];
  const asked = [dbRole, ...(body.data.extraRoles ?? []).map((r) => DB_ROLE[r])];

  // Already a worker with this email: add the new positions to their account (one person, one account)
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.status !== 'ACTIVE') {
      return fail(c, 409, `${existing.name} already has an account with this email, but their access was removed. Restore it first, then add the positions.`);
    }
    if (asked.includes('SYSTEM_ADMIN') && existing.role !== 'SYSTEM_ADMIN') {
      return fail(c, 409, `${existing.name} already has an account. System Admin can only be a main role: change their main role with the Positions button instead.`);
    }
    const held = rolesOf(existing);
    const added = [...new Set(asked)].filter((r) => !held.includes(r));
    if (added.length === 0) return fail(c, 409, `${existing.name} already holds ${new Set(asked).size > 1 ? 'these positions' : 'this position'}.`);
    const updated = await db.user.update({
      where: { id: existing.id },
      data: {
        extraRoles: [...new Set([...existing.extraRoles, ...added])].filter((r) => r !== existing.role),
        // A request for one of these positions is answered by this
        ...(existing.roleRequest && added.includes(existing.roleRequest) ? { roleRequest: null, roleRequestNote: null, roleRequestedAt: null } : {}),
      },
    });
    const labels = added.map((r) => ROLE_LABEL[r]);
    let emailed = true;
    await sendPositionAnswer(updated, labels.join(' and '), true).catch(() => (emailed = false));
    await audit(admin, 'Added positions to worker', existing.name, `${labels.join(', ')} · same account (${email})`);
    return c.json({ worker: listItem(updated), emailed, merged: true, added: labels });
  }

  const extras = [...new Set(asked.slice(1))].filter((r) => r !== dbRole && r !== 'SYSTEM_ADMIN');
  const user = await db.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      role: dbRole,
      extraRoles: extras,
      department: department || DEFAULT_DEPARTMENT[dbRole],
      status: 'ACTIVE',
      approvedAt: new Date(),
    },
  });
  const temp = await issueTempPassword(user.id);
  let emailed = true;
  const teams = [role, ...extras.map((r) => ROLE_LABEL[r])].join(', ');
  await sendWelcome(user, teams, temp).catch(() => (emailed = false));
  await audit(admin, 'Added worker', name, `${teams} · login details emailed to ${email}`);
  const fresh = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  return c.json({ worker: listItem(fresh), emailed }, 201);
});

/* Change role, or remove / restore access */
workerRoutes.patch('/:id', async (c) => {
  const admin = c.get('user');
  const body = z
    .object({
      role: roleLabel.optional(),
      status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
      department: z.string().trim().max(80).optional(),
      /** The full list of other positions they should hold */
      extraRoles: z.array(extraRole).max(EXTRA_ROLE_CHOICES.length).optional(),
      /** Answer to the position they applied for */
      request: z.enum(['accept', 'decline']).optional(),
    })
    .safeParse(await c.req.json().catch(() => null));
  if (!body.success) return fail(c, 400, 'Nothing to change.');
  const target = await db.user.findUnique({ where: { id: c.req.param('id') } });
  if (!target) return fail(c, 404, 'Worker not found.');
  if (body.data.request && !target.roleRequest) return fail(c, 409, 'This request was already answered or withdrawn.');

  const newRole = body.data.role ? DB_ROLE[body.data.role] : undefined;
  const mainRole = newRole ?? target.role;

  // Other positions: the list sent, or the current one, plus an accepted request; never the main role again
  const asked = target.roleRequest;
  const extrasBefore = target.extraRoles.filter((r) => r !== target.role);
  let extras = body.data.extraRoles ? body.data.extraRoles.map((r) => DB_ROLE[r]) : extrasBefore;
  if (body.data.request === 'accept' && asked) extras = [...extras, asked];
  extras = [...new Set(extras)].filter((r) => r !== mainRole && r !== 'SYSTEM_ADMIN');
  const extrasChanged = extras.length !== extrasBefore.length || extras.some((r) => !extrasBefore.includes(r));
  const lostExtra = extrasBefore.some((r) => !extras.includes(r) && r !== mainRole);
  // A request is closed when answered, or when they now hold that position anyway
  const closeRequest = !!asked && (!!body.data.request || mainRole === asked || extras.includes(asked));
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
      ...(extrasChanged || newRole ? { extraRoles: extras } : {}),
      ...(closeRequest ? { roleRequest: null, roleRequestNote: null, roleRequestedAt: null } : {}),
    },
  });
  // A new role, a position taken away or removed access takes effect immediately: sign them out everywhere.
  // (A position added only gives more, so they stay signed in and see it when the page reloads.)
  if ((newRole && newRole !== target.role) || lostExtra || body.data.status === 'INACTIVE') await endAllSessions(target.id);

  if (body.data.request && asked) sendPositionAnswer(target, ROLE_LABEL[asked], body.data.request === 'accept').catch(() => {});

  const label = (list: DbRole[]) => list.map((r) => ROLE_LABEL[r]).join(', ') || 'none';
  const what = [
    newRole && newRole !== target.role ? `role ${ROLE_LABEL[target.role]} → ${ROLE_LABEL[newRole]}` : '',
    body.data.request && asked ? `request to join ${ROLE_LABEL[asked]} ${body.data.request === 'accept' ? 'accepted' : 'declined'}` : '',
    extrasChanged ? `other positions: ${label(extras)}` : '',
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
