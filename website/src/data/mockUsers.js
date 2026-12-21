import pastorPhoto from '../assets/im1.jpeg';

export const DEPARTMENTS = {
  MEDIA: 'Media & Tech',
  SECRETARIAT: 'Secretariat & Records',
  INTERCESSION: 'Watchmen & Intercession',
  WORSHIP: 'Worship & Music (Choir)',
  USHERS: 'Ushers & Protocol',
  SANCTUARY: 'Sanctuary Care & Hospitality',
  PASTORAL: 'Pastoral & Discipleship',
  EXECUTIVE: 'Executive Leadership',
  ADMIN: 'System Administration'
};

export const ROLES = {
  MEDIA: 'Media Team',
  SECRETARY: 'Secretary',
  INTERCESSION: 'Prayer & Watchmen Leader',
  ASSISTANT_PASTOR: 'Assistant Pastor',
  SENIOR_PASTOR: 'Senior Pastor',
  SYSTEM_ADMIN: 'System Admin'
};

export const initialWorkers = [
  {
    id: 'user-1',
    name: 'Samuel Tanyi',
    email: 'media@kfmchurch.org',
    role: ROLES.MEDIA,
    phone: '+237 670 112 233',
    department: DEPARTMENTS.MEDIA,
    status: 'Active',
    lastLogin: '2026-10-16 17:40'
  },
  {
    id: 'user-2',
    name: 'Brenda Nkem',
    email: 'secretary@kfmchurch.org',
    role: ROLES.SECRETARY,
    phone: '+237 677 889 900',
    department: DEPARTMENTS.SECRETARIAT,
    status: 'Active',
    lastLogin: '2026-10-16 16:15'
  },
  {
    id: 'user-3',
    name: 'Elder David Mbah',
    email: 'prayer@kfmchurch.org',
    role: ROLES.INTERCESSION,
    phone: '+237 672 334 455',
    department: DEPARTMENTS.INTERCESSION,
    status: 'Active',
    lastLogin: '2026-10-16 15:30'
  },
  {
    id: 'user-4',
    name: 'Pastor Mary Fon',
    email: 'apastor@kfmchurch.org',
    role: ROLES.ASSISTANT_PASTOR,
    phone: '+237 699 445 566',
    department: DEPARTMENTS.PASTORAL,
    status: 'Active',
    lastLogin: '2026-10-16 14:10'
  },
  {
    id: 'user-5',
    name: 'Prophet Joseph Munary',
    email: 'prophet.joseph@kfmchurch.org',
    role: ROLES.SENIOR_PASTOR,
    phone: '+237 675 000 111',
    department: DEPARTMENTS.EXECUTIVE,
    status: 'Active',
    lastLogin: '2026-10-16 12:00',
    photo: pastorPhoto
  },
  {
    id: 'user-6',
    name: 'Admin Chief',
    email: 'admin@kfmchurch.org',
    role: ROLES.SYSTEM_ADMIN,
    phone: '+237 650 999 888',
    department: DEPARTMENTS.ADMIN,
    status: 'Active',
    lastLogin: '2026-10-16 18:05'
  },
  // Pending Approval Accounts (Simulating new worker registrations)
  {
    id: 'worker-pending-1',
    name: 'Pauline Mbarga',
    email: 'pauline.m@kfmchurch.org',
    role: 'Intercession Worker',
    phone: '+237 671 234 567',
    department: DEPARTMENTS.INTERCESSION,
    status: 'Pending',
    submittedAt: '2026-10-16 14:30',
    notes: 'Desires to serve in the 24/7 Watchmen prayer chain.'
  },
  {
    id: 'worker-pending-2',
    name: 'John Ewane',
    email: 'john.e@kfmchurch.org',
    role: 'Media Assistant',
    phone: '+237 682 345 678',
    department: DEPARTMENTS.MEDIA,
    status: 'Pending',
    submittedAt: '2026-10-16 16:10',
    notes: 'Experience in live video streaming and YouTube editing.'
  }
];
