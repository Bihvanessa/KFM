import {
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ClipboardCheck,
  Handshake,
  HandHeart,
  GraduationCap,
  UserPlus,
  Wallet,
  Images,
  Inbox,
  LayoutDashboard,
  Mail,
  Megaphone,
  Mic,
  Radio,
  ScrollText,
  Sparkles,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { DASHBOARD_SECTIONS, ROLES, sectionsForRole, type DashboardSectionKey, type Role } from '@kfm/shared';

/** Icon for every dashboard section (the section list itself lives in @kfm/shared). */
export const SECTION_ICONS: Record<DashboardSectionKey, LucideIcon> = {
  overview: LayoutDashboard,
  highlights: Sparkles,
  sermons: Mic,
  livestream: Radio,
  gallery: Images,
  events: CalendarDays,
  registrations: ClipboardCheck,
  announcements: Megaphone,
  messages: Inbox,
  mailbox: Mail,
  partners: Handshake,
  appointments: CalendarCheck,
  prayer: HandHeart,
  newcomers: UserPlus,
  disciples: GraduationCap,
  devotionals: BookOpen,
  staff: Users,
  finances: Wallet,
  workers: UserCog,
  logs: ScrollText,
};

/** What each role's workspace is called in the sidebar and greeting. */
export const TEAM_NAME: Record<Role, string> = {
  [ROLES.MEDIA]: 'Media Team',
  [ROLES.SECRETARY]: 'Secretariat',
  [ROLES.ASSISTANT_PASTOR]: 'Pastoral Care',
  [ROLES.SENIOR_PASTOR]: "Lead Pastor's Office",
  [ROLES.TREASURER]: 'Treasury',
  [ROLES.SYSTEM_ADMIN]: 'System Administration',
};

export const sectionHref = (path: string) => (path ? `/dashboard/${path}` : '/dashboard');

export interface NavItem {
  key: DashboardSectionKey;
  label: string;
  href: string;
  Icon: LucideIcon;
}

/** Menu for a role, generated from the shared permission map so it always matches the route guards. */
export const navForRole = (role: Role | null | undefined): NavItem[] =>
  sectionsForRole(role).map((s) => ({
    key: s.key,
    label: s.key === 'overview' ? 'Overview' : s.label,
    href: sectionHref(s.path),
    Icon: SECTION_ICONS[s.key],
  }));

/** The section a URL belongs to (for the page title in the top bar). */
export const sectionForPath = (pathname: string) => {
  const rest = pathname.replace(/^\/dashboard\/?/, '').split('/')[0];
  return DASHBOARD_SECTIONS.find((s) => s.path === rest) ?? DASHBOARD_SECTIONS[0];
};

export const initials = (name = '') =>
  name
    .replace(/^(Prophet|Pastor|Elder|Brother|Sister|Evangelist|Deacon|Deaconess|Rev\.?|Dr\.?)\s+/i, '')
    .replace(/\(.*?\)/g, '') // "Admin (test)" → "Admin"
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('') || 'W';
