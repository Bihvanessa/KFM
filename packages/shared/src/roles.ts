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
  TREASURER: 'Treasurer',
  SYSTEM_ADMIN: 'System Admin',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/** Database enum value for each role (legacy lowercase form; the server uses its own enum mapping). */
export const ROLE_DB_VALUE: Record<Role, string> = {
  [ROLES.MEDIA]: 'media',
  [ROLES.SECRETARY]: 'secretary',
  [ROLES.ASSISTANT_PASTOR]: 'assistant_pastor',
  [ROLES.SENIOR_PASTOR]: 'senior_pastor',
  [ROLES.TREASURER]: 'treasurer',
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
  FINANCE: 'Finance & Treasury',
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
  | 'registrations.view' // FR07: read the people registered for events
  | 'registrations.manage' // check people in, add by hand, remove (frees the seats)
  | 'announcements.manage' // FR08
  | 'contact.manage' // FR11
  | 'mail.manage' // the church mailbox: emails to contact@ / info@, replies
  | 'partners.manage' // partnership forms (Secretariat)
  | 'partners.view' // read-only list of partners
  | 'newcomers.manage' // connect cards from first-time visitors
  | 'staff.manage' // FR09
  | 'devotionals.manage' // FR10
  | 'discipleship.manage'
  | 'prayer.manage'
  | 'content.approve' // FR14: reads announcements and devotionals (Media posts without approval)
  | 'donations.view' // FR13: read the church finances and reports
  | 'finance.manage' // record money in and out (Treasurer)
  | 'stats.view' // FR17
  | 'workers.manage' // FR15
  | 'logs.view'; // FR16

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  [ROLES.MEDIA]: ['dashboard.view', 'highlights.manage', 'sermons.manage', 'events.manage', 'livestream.manage', 'gallery.manage'],
  [ROLES.SECRETARY]: ['dashboard.view', 'registrations.manage', 'announcements.manage', 'contact.manage', 'partners.manage', 'mail.manage'],
  [ROLES.ASSISTANT_PASTOR]: [
    'dashboard.view',
    'appointments.manage',
    'staff.manage',
    'devotionals.manage',
    'discipleship.manage',
    'prayer.manage',
    'newcomers.manage',
  ],
  [ROLES.SENIOR_PASTOR]: [
    'dashboard.view',
    'stats.view',
    'content.approve',
    'donations.view',
    'registrations.view',
    'appointments.view',
    'partners.view',
    'logs.view',
  ],
  [ROLES.TREASURER]: ['dashboard.view', 'finance.manage', 'donations.view', 'partners.view'],
  [ROLES.SYSTEM_ADMIN]: ['dashboard.view', 'workers.manage', 'logs.view', 'mail.manage'],
};

export const isRole = (value: unknown): value is Role =>
  Object.values(ROLES).includes(value as Role);

/**
 * A worker has one main position and may hold others too (e.g. the System Admin also serves
 * on the Media Team). Wherever a role is asked for, the full list of positions can be given.
 */
export type Roles = Role | readonly Role[] | null | undefined;

/** The positions as a clean list (unknown values dropped, no repeats). */
export const roleList = (roles: Roles): Role[] =>
  [...new Set((Array.isArray(roles) ? roles : roles ? [roles] : []) as Role[])].filter(isRole);

/** Everything these positions together may do. */
export const permissionsFor = (roles: Roles): Permission[] => [...new Set(roleList(roles).flatMap((r) => ROLE_PERMISSIONS[r]))];

/** True when one of the positions has at least one of the given permissions. */
export const can = (roles: Roles, ...anyOf: Permission[]): boolean => {
  const granted = permissionsFor(roles);
  return anyOf.some((p) => granted.includes(p));
};

/** True when one of the positions is this role. */
export const hasRole = (roles: Roles, role: Role) => roleList(roles).includes(role);

/** Positions a worker can hold on top of their main one, or apply for. System Admin is only ever a main position. */
export const EXTRA_ROLE_CHOICES: readonly Role[] = Object.values(ROLES).filter((r) => r !== ROLES.SYSTEM_ADMIN);

/**
 * Dashboard sections and the permissions that unlock them.
 * Platform-neutral (no icons/JSX) so web and mobile render their own navigation.
 */
export const DASHBOARD_SECTIONS = [
  { key: 'overview', label: 'Dashboard', path: '', anyOf: ['dashboard.view'] },
  { key: 'highlights', label: 'Homepage Highlights', path: 'highlights', anyOf: ['highlights.manage'] },
  { key: 'sermons', label: 'Sermons', path: 'sermons', anyOf: ['sermons.manage'] },
  { key: 'livestream', label: 'Livestream', path: 'livestream', anyOf: ['livestream.manage'] },
  { key: 'gallery', label: 'Service Gallery', path: 'gallery', anyOf: ['gallery.manage'] },
  { key: 'events', label: 'Events', path: 'events', anyOf: ['events.manage'] },
  { key: 'registrations', label: 'Event Registrations', path: 'registrations', anyOf: ['registrations.manage', 'registrations.view'] },
  { key: 'announcements', label: 'Announcements', path: 'announcements', anyOf: ['announcements.manage', 'content.approve'] },
  { key: 'mailbox', label: 'Mailbox', path: 'mailbox', anyOf: ['mail.manage'] },
  { key: 'messages', label: 'Contact Messages', path: 'messages', anyOf: ['contact.manage'] },
  { key: 'partners', label: 'Partners', path: 'partners', anyOf: ['partners.manage', 'partners.view'] },
  { key: 'appointments', label: 'Appointments', path: 'appointments', anyOf: ['appointments.manage', 'appointments.view'] },
  { key: 'prayer', label: 'Prayer Requests', path: 'prayer', anyOf: ['prayer.manage'] },
  { key: 'newcomers', label: 'New Visitors', path: 'newcomers', anyOf: ['newcomers.manage'] },
  { key: 'disciples', label: 'School of Spiritual Foundation', path: 'disciples', anyOf: ['discipleship.manage'] },
  { key: 'devotionals', label: 'Devotionals', path: 'devotionals', anyOf: ['devotionals.manage', 'content.approve'] },
  { key: 'staff', label: 'Staff & Leadership', path: 'staff', anyOf: ['staff.manage'] },
  { key: 'finances', label: 'Finances', path: 'finances', anyOf: ['finance.manage', 'donations.view'] },
  { key: 'workers', label: 'Worker Accounts', path: 'workers', anyOf: ['workers.manage'] },
  { key: 'logs', label: 'Activity Logs', path: 'logs', anyOf: ['logs.view'] },
] as const satisfies readonly {
  key: string;
  label: string;
  path: string;
  anyOf: readonly Permission[];
}[];

export type DashboardSectionKey = (typeof DASHBOARD_SECTIONS)[number]['key'];

export const sectionsForRole = (roles: Roles) =>
  DASHBOARD_SECTIONS.filter((s) => can(roles, ...s.anyOf));
