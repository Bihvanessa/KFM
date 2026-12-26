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

type HasRoles = Pick<User, 'role'> & { extraRoles?: DbRole[] | null };

/** The main role first, then any other positions the worker holds (no repeats). */
export const rolesOf = (u: HasRoles): DbRole[] => [...new Set([u.role, ...(u.extraRoles ?? [])])];

/** Everything the worker may do: the main role and their other positions together. */
export const permissionsOf = (u: HasRoles): readonly Permission[] => [
  ...new Set(rolesOf(u).flatMap((r) => ROLE_PERMISSIONS[ROLE_LABEL[r]])),
];

export const hasPermission = (u: HasRoles, ...anyOf: Permission[]) => {
  const granted = permissionsOf(u);
  return anyOf.some((p) => granted.includes(p));
};

/** True when the main role or one of the other positions is this role. */
export const holdsRole = (u: HasRoles, role: DbRole) => rolesOf(u).includes(role);

/** What the browser is allowed to know about a worker (never the password hash or lock counters). */
export const publicUser = (u: User) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: ROLE_LABEL[u.role],
  /** Every position held, the main one first. */
  roles: rolesOf(u).map((r) => ROLE_LABEL[r]),
  roleRequest: u.roleRequest ? { role: ROLE_LABEL[u.roleRequest], note: u.roleRequestNote ?? '', at: u.roleRequestedAt } : null,
  department: u.department,
  photo: u.photo,
  mustChangePassword: u.mustChangePassword,
  permissions: permissionsOf(u),
});
