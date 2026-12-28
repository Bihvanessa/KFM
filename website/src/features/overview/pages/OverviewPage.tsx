import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  Flame,
  GraduationCap,
  Handshake,
  HandCoins,
  HandHeart,
  Images,
  Inbox,
  Landmark,
  LayoutTemplate,
  Megaphone,
  Mic,
  Radio,
  ScrollText,
  ShieldCheck,
  Ticket,
  Upload,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { OPENING_BALANCE, ROLES, type FinanceEntry, type Role } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { TEAM_NAME } from '@/features/dashboard/nav';
import { useAttention, useWorkerSummary } from '@/features/dashboard/useAttention';
import { Avatar, EmptyState, formatXAF, Panel, PanelLink, rise, StatCard, StatusPill, type Stat } from '@/features/dashboard/ui/kit';

const DAY = 86_400_000;
const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
const daysUntil = (date: string) => Math.round((new Date(`${date}T00:00:00`).getTime() - today().getTime()) / DAY);

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};
const firstName = (name = '') => {
  const parts = name.split(/\s+/);
  return /^(Prophet|Pastor|Elder|Brother|Sister|Dr\.?)$/i.test(parts[0] ?? '') ? `${parts[0]} ${parts[1] ?? ''}`.trim() : parts[0];
};

const when = (stamp: string) => {
  const d = new Date(stamp.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return stamp;
  const days = Math.floor((today().getTime() - new Date(d).setHours(0, 0, 0, 0)) / DAY);
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (days <= 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

interface QuickAction {
  label: string;
  to: string;
  Icon: LucideIcon;
}

/** Figures and shortcuts for each role's overview. */
function useRoleOverview(roles: Role[]) {
  const app = useApp();
  const workers = useWorkerSummary(roles).data?.workers ?? [];
  const upcoming = app.events.filter((e: any) => e.status === 'published' && daysUntil(e.date) >= 0);
  const sum = (xs: any[], f: (x: any) => number) => xs.reduce((t, x) => t + (f(x) || 0), 0);
  const thisMonth = new Date().toLocaleDateString('en-CA').slice(0, 7);
  const finance: FinanceEntry[] = app.finance ?? [];
  const month = finance.filter((e) => e.date.startsWith(thisMonth) && e.category !== OPENING_BALANCE);
  const monthIn = sum(month.filter((e) => e.kind === 'income'), (e) => e.amount);
  const monthOut = sum(month.filter((e) => e.kind === 'expense'), (e) => e.amount);
  const balance = sum(finance, (e) => (e.kind === 'income' ? e.amount : -e.amount));
  const money = (n: number) => `${n < 0 ? '−' : ''}${formatXAF(Math.abs(n))}`;
  const registrations = app.eventRegistrations ?? [];
  const upcomingIds = new Set(upcoming.map((e: any) => e.id));
  const activeWorkers = workers.filter((w) => w.status === 'ACTIVE');
  const count = (xs: any[] | undefined, ...statuses: string[]) => (xs ?? []).filter((x) => statuses.includes(x.status)).length;

  const build = (role: Role) => {
  switch (role) {
    case ROLES.MEDIA:
      return {
        intro: 'Sermons, events, livestream, gallery and what people see first on the homepage.',
        stats: [
          { label: 'Published sermons', value: app.sermons.filter((s: any) => s.status === 'published').length, hint: `${app.shortVideos.length} short clips`, Icon: Mic, to: '/dashboard/sermons' },
          { label: 'Gallery moments', value: app.galleryMoments.length, hint: 'Photos and videos from services', Icon: Images, to: '/dashboard/gallery' },
          { label: 'Upcoming events', value: upcoming.length, hint: `Seats taken: ${sum(upcoming, (e) => e.registeredCount)}`, Icon: CalendarDays, to: '/dashboard/events' },
          { label: 'Livestream', value: app.livestream?.isLive ? 'Live' : 'Offline', hint: app.livestream?.title, Icon: Radio, to: '/dashboard/livestream' },
        ] as Stat[],
        actions: [
          { label: 'Upload a sermon', to: '/dashboard/sermons', Icon: Upload },
          { label: 'Create an event', to: '/dashboard/events', Icon: CalendarDays },
          { label: 'Add service photos', to: '/dashboard/gallery', Icon: Images },
          { label: 'Edit the homepage', to: '/dashboard/highlights', Icon: LayoutTemplate },
          { label: 'Livestream settings', to: '/dashboard/livestream', Icon: Radio },
        ] as QuickAction[],
      };
    case ROLES.SECRETARY:
      return {
        intro: 'The people registered for events, announcements and messages from the website.',
        stats: [
          { label: 'People registered', value: registrations.filter((r: any) => upcomingIds.has(r.eventId)).length, hint: `For ${upcoming.length} upcoming event${upcoming.length === 1 ? '' : 's'}`, Icon: ClipboardCheck, to: '/dashboard/registrations' },
          { label: 'Seats taken', value: sum(upcoming, (e) => e.registeredCount), hint: upcoming[0] ? `Next: ${upcoming[0].title}` : 'Nothing scheduled', Icon: Ticket, to: '/dashboard/registrations' },
          { label: 'New messages', value: app.contactMessages.filter((m: any) => m.status === 'New').length, hint: `${app.contactMessages.length} in the inbox`, Icon: Inbox, to: '/dashboard/messages' },
          { label: 'Partners to call', value: count(app.partners, 'Pending'), hint: `${count(app.partners, 'Active')} active partners`, Icon: Handshake, to: '/dashboard/partners' },
        ] as Stat[],
        actions: [
          { label: 'Event registrations', to: '/dashboard/registrations', Icon: ClipboardCheck },
          { label: 'Post an announcement', to: '/dashboard/announcements', Icon: Megaphone },
          { label: 'Open the inbox', to: '/dashboard/messages', Icon: Inbox },
          { label: 'Partnership forms', to: '/dashboard/partners', Icon: Handshake },
        ] as QuickAction[],
      };
    case ROLES.ASSISTANT_PASTOR:
      return {
        intro: 'Appointments, prayer requests, new visitors, the School of Spiritual Foundation and devotionals.',
        stats: [
          { label: 'Appointments to confirm', value: count(app.appointments, 'Pending'), hint: `${count(app.appointments, 'Confirmed')} confirmed and coming up`, Icon: CalendarCheck, to: '/dashboard/appointments' },
          { label: 'Prayer requests', value: count(app.prayerRequests, 'New'), hint: `New · ${count(app.prayerRequests, 'Praying')} being prayed for`, Icon: HandHeart, to: '/dashboard/prayer' },
          { label: 'New visitors to call', value: count(app.newcomers, 'New'), hint: 'From the connect card', Icon: UserPlus, to: '/dashboard/newcomers' },
          { label: 'School of Spiritual Foundation', value: count(app.disciples, 'Active'), hint: 'Active disciples', Icon: GraduationCap, to: '/dashboard/disciples' },
        ] as Stat[],
        actions: [
          { label: 'Review appointments', to: '/dashboard/appointments', Icon: CalendarCheck },
          { label: 'Prayer requests', to: '/dashboard/prayer', Icon: HandHeart },
          { label: 'Call new visitors', to: '/dashboard/newcomers', Icon: UserPlus },
          { label: 'School of Spiritual Foundation', to: '/dashboard/disciples', Icon: GraduationCap },
          { label: 'Write a devotional', to: '/dashboard/devotionals', Icon: BookOpen },
          { label: 'Update staff profiles', to: '/dashboard/staff', Icon: Users },
        ] as QuickAction[],
      };
    case ROLES.SENIOR_PASTOR:
      return {
        intro: 'A view over the whole ministry: finances, events, appointments and how the teams are doing.',
        stats: [
          { label: 'Money in this month', value: monthIn, unit: 'XAF', format: formatXAF, hint: `Out: ${formatXAF(monthOut)} XAF`, Icon: HandCoins, to: '/dashboard/finances' },
          { label: 'Asked to meet you', value: app.appointments.filter((a: any) => a.status === 'Pending').length, hint: 'Pastoral Care confirms the time', Icon: CalendarCheck, to: '/dashboard/appointments' },
          { label: 'Event registrations', value: sum(upcoming, (e) => e.registeredCount), hint: 'Seats for upcoming events', Icon: Ticket, to: '/dashboard/registrations' },
          { label: 'Upcoming events', value: upcoming.length, hint: upcoming[0] ? `Next: ${upcoming[0].title}` : 'Nothing scheduled', Icon: CalendarDays, to: '/dashboard/registrations' },
        ] as Stat[],
        actions: [
          { label: 'Event registrations', to: '/dashboard/registrations', Icon: ClipboardCheck },
          { label: 'Appointments', to: '/dashboard/appointments', Icon: CalendarCheck },
          { label: 'Finance report', to: '/dashboard/finances', Icon: HandCoins },
          { label: 'Activity logs', to: '/dashboard/logs', Icon: ScrollText },
        ] as QuickAction[],
      };
    case ROLES.TREASURER:
      return {
        intro: 'Every offering, tithe and gift that comes in, every payment that goes out, and the reports.',
        stats: [
          { label: 'Money in this month', value: monthIn, unit: 'XAF', format: formatXAF, hint: `${month.filter((e) => e.kind === 'income').length} records`, Icon: ArrowDownLeft, to: '/dashboard/finances' },
          { label: 'Money out this month', value: monthOut, unit: 'XAF', format: formatXAF, hint: `${month.filter((e) => e.kind === 'expense').length} records`, Icon: ArrowUpRight, to: '/dashboard/finances' },
          { label: 'Difference', value: money(monthIn - monthOut), unit: 'XAF', hint: 'This month', Icon: Wallet, to: '/dashboard/finances' },
          { label: 'Recorded balance', value: money(balance), unit: 'XAF', hint: 'Everything recorded so far', Icon: Landmark, to: '/dashboard/finances' },
        ] as Stat[],
        actions: [
          { label: 'Record money in', to: '/dashboard/finances?new=income', Icon: ArrowDownLeft },
          { label: 'Record money out', to: '/dashboard/finances?new=expense', Icon: ArrowUpRight },
          { label: 'Finance report', to: '/dashboard/finances', Icon: FileSpreadsheet },
          { label: 'Partners', to: '/dashboard/partners', Icon: Handshake },
        ] as QuickAction[],
      };
    default:
      return {
        intro: 'Worker accounts, permissions and the activity record.',
        stats: [
          { label: 'Active workers', value: activeWorkers.length, hint: 'Can sign in', Icon: UserCheck, to: '/dashboard/workers' },
          { label: 'Signed in now', value: activeWorkers.filter((w) => w.signedInDevices > 0).length, hint: 'On at least one device', Icon: Users, to: '/dashboard/workers' },
          { label: 'Not signed in yet', value: activeWorkers.filter((w) => w.waitingForFirstSignIn).length, hint: 'Still on the emailed password', Icon: UserCog, to: '/dashboard/workers' },
          { label: 'Roles', value: Object.keys(ROLES).length, hint: 'Each with its own access', Icon: ShieldCheck },
        ] as Stat[],
        actions: [
          { label: 'Add a worker', to: '/dashboard/workers', Icon: UserCheck },
          { label: 'Activity logs', to: '/dashboard/logs', Icon: ScrollText },
        ] as QuickAction[],
      };
  }
  };

  // The main position gives the figures; the shortcuts of any other positions are added after its own
  const [main = ROLES.MEDIA, ...others] = roles;
  const own = build(main);
  const extra = others.flatMap((r) => build(r).actions).filter((a, i, all) => !own.actions.some((o) => o.to === a.to) && all.findIndex((b) => b.to === a.to) === i);
  return { ...own, actions: [...own.actions, ...extra] };
}

/* Navy card with the next event, echoing the homepage's featured event */
const NextUp = ({ index }: { index: number }) => {
  const { events, featuredEvent } = useApp();
  const next = [...events].filter((e: any) => e.status === 'published' && daysUntil(e.date) >= 0).sort((a: any, b: any) => a.date.localeCompare(b.date))[0];
  if (!next) return null;
  const d = daysUntil(next.date);
  const date = new Date(`${next.date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const featured = featuredEvent?.isVisible && featuredEvent.title === next.title;

  return (
    <section {...rise(index)} className="dash-rise relative overflow-hidden rounded-[22px] bg-kfm-navy-ink p-6 text-white">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-kfm-blue/30 blur-3xl" />
      <div className="relative flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/50">Next up</p>
        {featured && <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80">On the homepage</span>}
      </div>
      <div className="relative mt-5 flex gap-4">
        {next.banner && <img src={next.banner} alt="" className="h-24 w-20 shrink-0 rounded-2xl object-cover ring-1 ring-white/15" />}
        <div className="min-w-0">
          <p className="font-display text-2xl leading-tight">{next.title}</p>
          <p className="mt-1.5 text-sm text-white/60">
            {date}
            {next.time ? ` · ${next.time}` : ''}
          </p>
        </div>
      </div>
      <div className="relative mt-6 flex items-end justify-between gap-4 border-t border-white/10 pt-5">
        <p>
          <span className="font-display text-5xl leading-none">{d === 0 ? 'Today' : d}</span>
          {d > 0 && <span className="ml-2 text-sm text-white/60">{d === 1 ? 'day to go' : 'days to go'}</span>}
        </p>
        <Link to={`/events/${next.id}`} target="_blank" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
          View <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
};

/* Progress of the running programme (e.g. 30 Days Prayer Challenge) */
const Programme = ({ index }: { index: number }) => {
  const { ongoingProgram: p } = useApp();
  if (!p?.isVisible) return null;
  const total = Math.round((new Date(`${p.endDate}T00:00:00`).getTime() - new Date(`${p.startDate}T00:00:00`).getTime()) / DAY) + 1;
  const day = Math.min(total, Math.max(0, -daysUntil(p.startDate) + 1));
  if (day <= 0 || day > total) return null;
  return (
    <Panel className="dash-rise" style={rise(index).style}>
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-kfm-rose-soft text-kfm-rose">
          <Flame className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-kfm-navy-ink">{p.title}</p>
          <p className="text-xs text-slate-500">
            Day {day} of {total}
          </p>
        </div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-kfm-navy-ink transition-[width] duration-1000" style={{ width: `${(day / total) * 100}%` }} />
      </div>
    </Panel>
  );
};

export const OverviewPage = () => {
  const app = useApp();
  const role = app.currentRole as Role;
  const roles = app.currentRoles as Role[];
  const { intro, stats, actions } = useRoleOverview(roles);
  const attention = useAttention(roles);
  const ownTeamOnly = role === ROLES.MEDIA || role === ROLES.SECRETARY || role === ROLES.ASSISTANT_PASTOR || role === ROLES.TREASURER;
  // From the server's activity log: the Lead Pastor and System Admin see everything; teams see their own changes
  const serverLog = useQuery({
    queryKey: ['logs', 'overview', ownTeamOnly],
    queryFn: () => api<{ logs: any[] }>(ownTeamOnly ? '/content/activity' : '/logs?limit=6'),
    enabled: !!role,
    staleTime: 30_000,
  });
  const activity = (serverLog.data?.logs ?? []).map((l) => ({
    ...l,
    timestamp: /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(l.timestamp) ? l.timestamp : new Date(l.timestamp).toLocaleString('sv-SE').slice(0, 16),
  }));
  const dateLine = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      {/* Greeting */}
      <header className="dash-rise flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-kfm-blue">
            <span className="h-px w-8 bg-kfm-blue/50" />
            {dateLine} · {roles.map((r) => TEAM_NAME[r]).join(' · ')}
          </p>
          <h1 className="mt-3 font-display text-[2.2rem] leading-[1.05] text-kfm-navy-ink sm:text-[3rem]">
            {greeting()}, {firstName(app.currentUser?.name)}.
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-500">{intro}</p>
        </div>
        {actions[0] && (
          <Link to={actions[0].to} className="btn-main btn-sweep btn-shine-idle group inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-full px-6 text-sm font-semibold md:self-auto">
            {actions[0].label}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        )}
      </header>

      {/* Figures */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} stat={s} index={i + 1} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          {/* Announcements for the whole team (including "Workers only" ones) */}
          {(app.teamNotices ?? []).length > 0 && (
            <Panel title="Notices for the team" className="dash-rise" style={rise(4).style} bodyClassName="px-6 pb-5">
              <ul className="divide-y divide-slate-100">
                {app.teamNotices.map((n: any) => (
                  <li key={n.id} className="py-3.5 first:pt-0 last:pb-0">
                    <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-kfm-navy-ink">
                      <Megaphone className="h-4 w-4 text-kfm-blue" />
                      {n.title}
                      {!n.showOnWebsite && <StatusPill tone="neutral">Workers only</StatusPill>}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600">{n.message}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {/* Devotionals kept for the workers (not on the website) */}
          {(app.teamDevotionals ?? []).length > 0 && (
            <Panel title="Devotional for the team" className="dash-rise" style={rise(4).style} bodyClassName="px-6 pb-5">
              <ul className="divide-y divide-slate-100">
                {app.teamDevotionals.map((d: any, i: number) => (
                  <li key={d.id} className="py-3.5 first:pt-0 last:pb-0">
                    <details open={i === 0} className="group">
                      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 text-[15px] font-semibold text-kfm-navy-ink [&::-webkit-details-marker]:hidden">
                        <BookOpen className="h-4 w-4 text-kfm-blue" />
                        {d.title}
                        <span className="text-[13px] font-normal text-slate-400">
                          {new Date(`${d.date}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                          {d.passage ? ` · ${d.passage}` : ''}
                        </span>
                      </summary>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{d.content}</p>
                      {d.author && <p className="mt-2 text-[13px] text-slate-400">{d.author}</p>}
                    </details>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {/* Needs attention */}
          <Panel
            title="Needs your attention"
            action={attention.length > 0 && <StatusPill tone="navy">{attention.length}</StatusPill>}
            className="dash-rise"
            style={rise(5).style}
            bodyClassName="px-3 pb-3"
          >
            {attention.length === 0 ? (
              <EmptyState Icon={CheckCircle2} title="You're all caught up">
                Nothing is waiting on you right now.
              </EmptyState>
            ) : (
              <ul>
                {attention.map((a) => (
                  <li key={a.id}>
                    <Link to={a.to} className="group flex items-center gap-4 rounded-2xl px-3 py-3.5 transition-colors hover:bg-slate-50">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${a.tone === 'urgent' ? 'bg-kfm-rose' : 'bg-kfm-blue'}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold text-kfm-navy-ink">{a.title}</span>
                        <span className="mt-0.5 block truncate text-[13px] text-slate-500">{a.detail}</span>
                      </span>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 transition-colors group-hover:bg-kfm-navy-ink group-hover:text-white">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* Recent activity */}
          <Panel
            title={ownTeamOnly ? "Your team's recent activity" : 'Recent activity'}
            action={app.currentRole && (roles.includes(ROLES.SENIOR_PASTOR) || roles.includes(ROLES.SYSTEM_ADMIN)) && <PanelLink to="/dashboard/logs">All activity</PanelLink>}
            className="dash-rise"
            style={rise(6).style}
            bodyClassName="px-6 pb-2"
          >
            {activity.length === 0 ? (
              <EmptyState Icon={ScrollText} title="No activity yet">
                Changes your team makes will appear here.
              </EmptyState>
            ) : (
              <ol className="relative">
                {activity.map((l: any, i: number) => (
                  <li key={l.id} className="relative flex gap-4 pb-5">
                    {i < activity.length - 1 && <span className="absolute left-[19px] top-11 h-[calc(100%-36px)] w-px bg-slate-200" />}
                    <Avatar name={l.user} size={40} />
                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="text-sm text-slate-600">
                        <span className="font-semibold text-kfm-navy-ink">{l.user}</span> {String(l.action).toLowerCase()}
                      </p>
                      <p className="mt-0.5 truncate text-[13px] text-slate-500">{/^sign[- ]?in$/i.test(l.entity) ? String(l.description).replace(/::ffff:/g, '') : l.entity}</p>
                    </div>
                    <span className="shrink-0 pt-1 text-xs text-slate-400">{when(l.timestamp)}</span>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <NextUp index={5} />
          <Programme index={6} />
          <Panel title="Quick actions" className="dash-rise" style={rise(7).style} bodyClassName="px-3 pb-3">
            <ul>
              {actions.map(({ label, to, Icon }) => (
                <li key={label}>
                  <Link to={to} className="group flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-slate-50">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-kfm-blue-mist text-kfm-blue transition-colors duration-300 group-hover:bg-kfm-navy-ink group-hover:text-white">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="flex-1 text-sm font-semibold text-kfm-navy-ink">{label}</span>
                    <ArrowRight className="h-4 w-4 text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-kfm-navy-ink" />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
};
