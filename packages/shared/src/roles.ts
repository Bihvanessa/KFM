/**
 * Roles & permissions (FR02 Role-Based Access Control).
 *
 * The website uses this to decide what to SHOW. The real protection is the API
 * server (server/src/auth/guard.ts), which checks these same permissions on every request.
 */

export const ROLES = {
  MEDIA: 'Media Team',
  SECRETARY: 'Secretary',
  ASSISTANT_PASTOR: 'Assistant Pastor',
  SENIOR_PASTOR: 'Senior Pastor',
  SYSTEM_ADMIN: 'System Admin',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/** Database enum value for each role (legacy lowercase form; the server uses its own enum mapping). */
export const ROLE_DB_VALUE: Record<Role, string> = {
  [ROLES.MEDIA]: 'media',
  [ROLES.SECRETARY]: 'secretary',
  [ROLES.ASSISTANT_PASTOR]: 'assistant_pastor',
  [ROLES.SENIOR_PASTOR]: 'senior_pastor',
  [ROLES.SYSTEM_ADMIN]: 'system_admin',
};

/** Departments are organisational labels only — access is decided by role. */
export const DEPARTMENTS = {
  MEDIA: 'Media & Tech',
  SECRETARIAT: 'Secretariat & Records',
  INTERCESSION: 'Watchmen & Intercession',
  WORSHIP: 'Worship & Music (Choir)',
  USHERS: 'Ushers & Protocol',
  SANCTUARY: 'Sanctuary Care & Hospitality',
  PASTORAL: 'Pastoral & Discipleship',
  EXECUTIVE: 'Executive Leadership',
  ADMIN: 'System Administration',
} as const;

export type Department = (typeof DEPARTMENTS)[keyof typeof DEPARTMENTS];

export type Permission =
  | 'dashboard.view'
  | 'sermons.manage' // FR04
  | 'livestream.manage' // FR05
  | 'gallery.manage'
  | 'highlights.manage' // homepage featured event + promo cards (Media Team)
  | 'appointments.manage' // pastoral appointment bookings
  | 'appointments.view' // read-only: requests made to meet the Senior Pastor
  | 'events.manage' // FR06
  | 'registrations.view' // FR07
  | 'announcements.manage' // FR08
  | 'contact.manage' // FR11
  | 'partners.manage'
  | 'staff.manage' // FR09
  | 'devotionals.manage' // FR10
  | 'discipleship.manage'
  | 'prayer.manage'
  | 'content.approve' // FR14
  | 'donations.view' // FR13
  | 'stats.view' // FR17
  | 'workers.manage' // FR15
  | 'logs.view'; // FR16

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  [ROLES.MEDIA]: ['dashboard.view', 'highlights.manage', 'sermons.manage', 'livestream.manage', 'gallery.manage'],
  [ROLES.SECRETARY]: [
    'dashboard.view',
    'events.manage',
    'registrations.view',
    'announcements.manage',
    'contact.manage',
    'partners.manage',
  ],
  [ROLES.ASSISTANT_PASTOR]: [
    'dashboard.view',
    'appointments.manage',
    'staff.manage',
    'devotionals.manage',
    'discipleship.manage',
    'prayer.manage',
  ],
  [ROLES.SENIOR_PASTOR]: [
    'dashboard.view',
    'stats.view',
    'content.approve',
    'donations.view',
    'registrations.view',
    'appointments.view',
    'logs.view',
  ],
  [ROLES.SYSTEM_ADMIN]: ['dashboard.view', 'workers.manage', 'logs.view'],
};

export const isRole = (value: unknown): value is Role =>
  Object.values(ROLES).includes(value as Role);

/** True when the role has at least one of the given permissions. */
export const can = (role: Role | null | undefined, ...anyOf: Permission[]): boolean => {
  if (!role || !isRole(role)) return false;
  const granted = ROLE_PERMISSIONS[role];
  return anyOf.some((p) => granted.includes(p));
};

/**
 * Dashboard sections and the permissions that unlock them.
 * Platform-neutral (no icons/JSX) so web and mobile render their own navigation.
 */
export const DASHBOARD_SECTIONS = [
  { key: 'overview', label: 'Dashboard', path: '', anyOf: ['dashboard.view'] },
  { key: 'highlights', label: 'Homepage Highlights', path: 'highlights', anyOf: ['highlights.manage'] },
  { key: 'sermons', label: 'Sermons', path: 'sermons', anyOf: ['sermons.manage', 'content.approve'] },
  { key: 'livestream', label: 'Livestream', path: 'livestream', anyOf: ['livestream.manage'] },
  { key: 'gallery', label: 'Service Gallery', path: 'gallery', anyOf: ['gallery.manage'] },
  { key: 'events', label: 'Events', path: 'events', anyOf: ['events.manage', 'content.approve'] },
  { key: 'announcements', label: 'Announcements', path: 'announcements', anyOf: ['announcements.manage', 'content.approve'] },
  { key: 'messages', label: 'Contact Messages', path: 'messages', anyOf: ['contact.manage'] },
  { key: 'appointments', label: 'Appointments', path: 'appointments', anyOf: ['appointments.manage', 'appointments.view'] },
  { key: 'devotionals', label: 'Devotionals', path: 'devotionals', anyOf: ['devotionals.manage', 'content.approve'] },
  { key: 'staff', label: 'Staff & Leadership', path: 'staff', anyOf: ['staff.manage'] },
  { key: 'donations', label: 'Giving & Finances', path: 'donations', anyOf: ['donations.view'] },
  { key: 'workers', label: 'Worker Accounts', path: 'workers', anyOf: ['workers.manage'] },
  { key: 'logs', label: 'Activity Logs', path: 'logs', anyOf: ['logs.view'] },
] as const satisfies readonly {
  key: string;
  label: string;
  path: string;
  anyOf: readonly Permission[];
}[];

export type DashboardSectionKey = (typeof DASHBOARD_SECTIONS)[number]['key'];

export const sectionsForRole = (role: Role | null | undefined) =>
  DASHBOARD_SECTIONS.filter((s) => can(role, ...s.anyOf));
