import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { APPOINTMENT_WITH, OPENING_BALANCE, ROLES, hasRole, type FinanceEntry, type Role, type Roles } from '@kfm/shared';
import { to12h } from '@/features/dashboard/ui/format';
import { useApp } from '@/app/AppContext';
import { api } from '@/lib/api';
import { getMomentAgeDays } from '@/features/gallery/data/mockGallery';

export type AttentionTone = 'urgent' | 'normal';

export interface AttentionItem {
  id: string;
  title: string;
  detail: string;
  to: string;
  tone: AttentionTone;
}

/** The fields of /api/workers that the overview and the bell need (System Admin only). */
export interface WorkerSummary {
  id: string;
  name: string;
  status: 'ACTIVE' | 'INACTIVE';
  waitingForFirstSignIn: boolean;
  locked: boolean;
  signedInDevices: number;
  createdAt: string;
  roleRequest: { role: Role; note: string; at: string } | null;
}

/** Worker accounts from the server; only fetched for the System Admin (everyone else gets 403). */
export const useWorkerSummary = (roles: Roles) =>
  useQuery({
    queryKey: ['workers'],
    queryFn: () => api<{ workers: WorkerSummary[] }>('/workers'),
    enabled: hasRole(roles, ROLES.SYSTEM_ADMIN),
    staleTime: 60_000,
  });

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const DAY = 86_400_000;
const daysUntil = (date: string) => Math.ceil((new Date(`${date}T00:00:00`).getTime() - Date.now()) / DAY);
const todayIso = () => new Date().toLocaleDateString('en-CA');

/**
 * Things the signed-in worker should act on, worked out from the current data.
 * Feeds the bell in the top bar and "Needs your attention" on the overview.
 */
export function useAttention(roles: Roles): AttentionItem[] {
  const app = useApp();
  const workers = useWorkerSummary(roles).data?.workers;
  const has = (r: Role) => hasRole(roles, r);

  return useMemo(() => {
    const items: AttentionItem[] = [];
    const add = (item: AttentionItem | false) => item && items.push(item);

    if (has(ROLES.MEDIA)) {
      // Media publishes without approval: remind them of anything still kept as a draft
      const drafts = app.sermons.filter((s: any) => s.status !== 'published');
      add(drafts.length > 0 && {
        id: 'sermon-drafts',
        title: `${plural(drafts.length, 'sermon')} still in draft`,
        detail: 'Publish when ready so members can listen.',
        to: '/dashboard/sermons',
        tone: 'normal',
      });
      const eventDrafts = app.events.filter((e: any) => e.status !== 'published' && daysUntil(e.date) >= 0);
      add(eventDrafts.length > 0 && {
        id: 'event-drafts',
        title: `${plural(eventDrafts.length, 'event')} not published yet`,
        detail: `${eventDrafts.map((e: any) => e.title).join(', ')}. People can only register once it is published.`,
        to: '/dashboard/events',
        tone: 'normal',
      });
      const keep = app.galleryRetentionSettings?.retentionDays ?? 30;
      const expiring = app.galleryMoments.filter((m: any) => !m.isPermanent && keep - getMomentAgeDays(m.serviceDate) <= 5);
      add(expiring.length > 0 && {
        id: 'gallery-expiring',
        title: `${plural(expiring.length, 'gallery item')} near the end of the keep period`,
        detail: `They are cleared only when someone presses Remove old. Keep the best ones for good.`,
        to: '/dashboard/gallery',
        tone: 'urgent',
      });
      const fe = app.featuredEvent;
      add(fe?.isVisible && fe?.date && daysUntil(fe.date) < 0 && {
        id: 'featured-past',
        title: 'The homepage still features a past event',
        detail: `"${fe.title}" has ended. Choose the next one.`,
        to: '/dashboard/highlights',
        tone: 'urgent',
      });
    }

    // Emails to contact@ / info@ (Secretariat and System Admin)
    const mail = app.mailNew;
    add((has(ROLES.SECRETARY) || has(ROLES.SYSTEM_ADMIN)) && mail?.count > 0 && {
      id: 'mail-new',
      title: `${plural(mail.count, 'new email')} in the Mailbox`,
      detail: `Latest from ${mail.latestFrom}${mail.latestSubject ? `: ${mail.latestSubject}` : ''}`,
      to: '/dashboard/mailbox',
      tone: 'urgent',
    });

    if (has(ROLES.SECRETARY)) {
      const fresh = app.contactMessages.filter((m: any) => m.status === 'New');
      add(fresh.length > 0 && {
        id: 'messages-new',
        title: `${plural(fresh.length, 'new message')} in the inbox`,
        detail: `Latest from ${fresh[0].name}: ${fresh[0].subject}`,
        to: '/dashboard/messages',
        tone: 'urgent',
      });

      const partners = (app.partners ?? []).filter((p: any) => p.status === 'Pending');
      add(partners.length > 0 && {
        id: 'partners-pending',
        title: `${plural(partners.length, 'partnership form')} to follow up`,
        detail: `Latest from ${partners[0].name}. The website promised them a call from the Secretariat.`,
        to: '/dashboard/partners',
        tone: 'urgent',
      });

      // A cancelled event with people still on the list: they need to be told
      const regs = app.eventRegistrations ?? [];
      const cancelled = app.events.filter((e: any) => e.status === 'cancelled' && daysUntil(e.date) >= 0 && regs.some((r: any) => r.eventId === e.id));
      add(cancelled.length > 0 && {
        id: 'events-cancelled',
        title: `${plural(cancelled.length, 'cancelled event')} with people registered`,
        detail: `${cancelled.map((e: any) => e.title).join(', ')}. Let everyone on the list know.`,
        to: `/dashboard/registrations?event=${cancelled[0].id}`,
        tone: 'urgent',
      });

      const soon = app.events.filter((e: any) => {
        const d = daysUntil(e.date);
        return e.status === 'published' && d >= 0 && d <= 7;
      });
      add(soon.length > 0 && {
        id: 'events-soon',
        title: `${plural(soon.length, 'event')} this week`,
        detail: `${soon.map((e: any) => `${e.title} (${e.registeredCount} seats)`).join(', ')}. Get the list ready for the door.`,
        to: `/dashboard/registrations?event=${soon[0].id}`,
        tone: 'normal',
      });
    }

    if (has(ROLES.ASSISTANT_PASTOR)) {
      const pending = app.appointments.filter((a: any) => a.status === 'Pending');
      add(pending.length > 0 && {
        id: 'appointments-pending',
        title: `${plural(pending.length, 'appointment request')} to confirm`,
        detail: `${pending[0].name}: ${pending[0].reason}`,
        to: '/dashboard/appointments',
        tone: 'urgent',
      });
      const today = app.appointments.filter((a: any) => a.status === 'Confirmed' && a.confirmedDate === todayIso());
      add(today.length > 0 && {
        id: 'appointments-today',
        title: `${plural(today.length, 'meeting')} today`,
        detail: today.map((a: any) => a.name).join(', '),
        to: '/dashboard/appointments',
        tone: 'normal',
      });
      const prayers = (app.prayerRequests ?? []).filter((p: any) => p.status === 'New');
      add(prayers.length > 0 && {
        id: 'prayer-new',
        title: `${plural(prayers.length, 'new prayer request')}`,
        detail: 'Sent from the Contact page. Mark them as Praying once someone has taken them.',
        to: '/dashboard/prayer',
        tone: 'urgent',
      });
      const visitors = (app.newcomers ?? []).filter((v: any) => v.status === 'New');
      add(visitors.length > 0 && {
        id: 'newcomers-new',
        title: `${plural(visitors.length, 'new visitor')} to call`,
        detail: `${visitors.map((v: any) => v.name).slice(0, 3).join(', ')}. The website promised a call from the welcome team.`,
        to: '/dashboard/newcomers',
        tone: 'urgent',
      });
      const joined = (app.disciples ?? []).filter((d: any) => d.status === 'Active' && !d.handledBy);
      add(joined.length > 0 && {
        id: 'disciples-new',
        title: `${plural(joined.length, 'person', 'people')} joined the School of Spiritual Foundation`,
        detail: 'Nobody has followed them up yet. Call them and set their stage.',
        to: '/dashboard/disciples',
        tone: 'normal',
      });
      const latest = [...app.devotionals].filter((d: any) => d.status === 'published').sort((a: any, b: any) => b.date.localeCompare(a.date))[0];
      add((!latest || daysUntil(latest.date) < -3) && {
        id: 'devotional-due',
        title: 'No new devotional for a few days',
        detail: latest ? `The last one was "${latest.title}".` : 'Write the first one.',
        to: '/dashboard/devotionals',
        tone: 'normal',
      });
    }

    if (has(ROLES.SENIOR_PASTOR)) {
      // Requests to meet the Senior Pastor: shown for information, Pastoral Care replies
      const mine = (app.appointments ?? []).filter((a: any) => a.meetWith === APPOINTMENT_WITH[0]);
      const asked = mine.filter((a: any) => a.status === 'Pending');
      const todays = mine.filter((a: any) => a.status === 'Confirmed' && a.confirmedDate === todayIso());
      add(todays.length > 0 && {
        id: 'meetings-today-sp',
        title: `${plural(todays.length, 'meeting')} with you today`,
        detail: todays.map((a: any) => `${a.name}${a.confirmedTime ? ` at ${to12h(a.confirmedTime)}` : ''}`).join(', '),
        to: '/dashboard/appointments',
        tone: 'normal',
      });
      add(asked.length > 0 && {
        id: 'asked-to-meet-sp',
        title: `${plural(asked.length, 'person', 'people')} asked to meet you`,
        detail: `${asked.map((a: any) => a.name).join(', ')}. Pastoral Care will confirm the time.`,
        to: '/dashboard/appointments',
        tone: 'normal',
      });
    }

    if (has(ROLES.TREASURER)) {
      const finance: FinanceEntry[] = app.finance ?? [];
      const thisMonth = todayIso().slice(0, 7);
      const month = finance.filter((e) => e.date.startsWith(thisMonth) && e.category !== OPENING_BALANCE);
      const last = [...finance].sort((a, b) => b.date.localeCompare(a.date))[0];
      const quiet = !last || daysUntil(last.date) < -7;
      add(finance.length === 0 && {
        id: 'finance-start',
        title: 'Start the church books',
        detail: `Record what the church has today as "${OPENING_BALANCE}", then each offering and payment.`,
        to: '/dashboard/finances?new=income',
        tone: 'normal',
      });
      add(finance.length > 0 && quiet && {
        id: 'finance-quiet',
        title: 'Nothing recorded for over a week',
        detail: `The last record was on ${last!.date}. Add Sunday's offerings and any payments.`,
        to: '/dashboard/finances?new=income',
        tone: 'normal',
      });
      const inM = month.filter((e) => e.kind === 'income').reduce((s, e) => s + e.amount, 0);
      const outM = month.filter((e) => e.kind === 'expense').reduce((s, e) => s + e.amount, 0);
      add(outM > inM && {
        id: 'finance-over',
        title: 'More went out than came in this month',
        detail: `${(outM - inM).toLocaleString('en-US')} XAF more spent than received so far.`,
        to: '/dashboard/finances',
        tone: 'urgent',
      });
    }

    if (has(ROLES.SYSTEM_ADMIN) && workers) {
      const active = workers.filter((w) => w.status === 'ACTIVE');
      const asking = active.filter((w) => w.roleRequest);
      add(asking.length > 0 && {
        id: 'workers-position-requests',
        title: `${plural(asking.length, 'worker')} asked to join another team`,
        detail: asking.map((w) => `${w.name}: ${w.roleRequest!.role}`).join(', '),
        to: '/dashboard/workers',
        tone: 'urgent',
      });
      const locked = active.filter((w) => w.locked);
      add(locked.length > 0 && {
        id: 'workers-locked',
        title: `${plural(locked.length, 'worker')} locked out for now`,
        detail: `${locked.map((w) => w.name).join(', ')}. Too many wrong passwords; send a new one if they are stuck.`,
        to: '/dashboard/workers',
        tone: 'urgent',
      });
      const stuck = active.filter((w) => w.waitingForFirstSignIn && Date.now() - new Date(w.createdAt).getTime() > 3 * DAY);
      add(stuck.length > 0 && {
        id: 'workers-not-started',
        title: `${plural(stuck.length, 'worker')} never signed in`,
        detail: `${stuck.map((w) => w.name).join(', ')}. The emailed password expires after 7 days.`,
        to: '/dashboard/workers',
        tone: 'normal',
      });
    }

    return items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app, roles, workers]);
}
