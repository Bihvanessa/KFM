import type { Role as DbRole, User } from '@prisma/client';
import { ROLES, ROLE_PERMISSIONS, type Permission, type Role } from '@kfm/shared';

/** Database role → the label used everywhere else (same list the website uses). */
export const ROLE_LABEL: Record<DbRole, Role> = {
  MEDIA: ROLES.MEDIA,
  SECRETARY: ROLES.SECRETARY,
  ASSISTANT_PASTOR: ROLES.ASSISTANT_PASTOR,
  SENIOR_PASTOR: ROLES.SENIOR_PASTOR,
  TREASURER: ROLES.TREASURER,
  SYSTEM_ADMIN: ROLES.SYSTEM_ADMIN,
};

export const DB_ROLE = Object.fromEntries(Object.entries(ROLE_LABEL).map(([db, label]) => [label, db])) as Record<Role, DbRole>;

export const permissionsOf = (role: DbRole): readonly Permission[] => ROLE_PERMISSIONS[ROLE_LABEL[role]];

export const hasPermission = (role: DbRole, ...anyOf: Permission[]) => anyOf.some((p) => permissionsOf(role).includes(p));

/** What the browser is allowed to know about a worker (never the password hash or lock counters). */
export const publicUser = (u: User) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: ROLE_LABEL[u.role],
  department: u.department,
  photo: u.photo,
  mustChangePassword: u.mustChangePassword,
  permissions: permissionsOf(u.role),
});
