import { useMemo } from 'react';
import { ROLES, type Role } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { getMomentAgeDays } from '@/features/gallery/data/mockGallery';

export type AttentionTone = 'urgent' | 'normal';

export interface AttentionItem {
  id: string;
  title: string;
  detail: string;
  to: string;
  tone: AttentionTone;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const DAY = 86_400_000;
const daysUntil = (date: string) => Math.ceil((new Date(`${date}T00:00:00`).getTime() - Date.now()) / DAY);

/**
 * Things the signed-in worker should act on, worked out from the current data.
 * Feeds the bell in the top bar and "Needs your attention" on the overview.
 */
export function useAttention(role: Role | null | undefined): AttentionItem[] {
  const app = useApp();

  return useMemo(() => {
    const items: AttentionItem[] = [];
    const add = (item: AttentionItem | false) => item && items.push(item);

    if (role === ROLES.MEDIA) {
      const drafts = app.sermons.filter((s: any) => s.status !== 'published');
      add(drafts.length > 0 && {
        id: 'sermon-drafts',
        title: `${plural(drafts.length, 'sermon')} still in draft`,
        detail: 'Finish and publish so members can listen.',
        to: '/dashboard/sermons',
        tone: 'normal',
      });
      const keep = app.galleryRetentionSettings?.retentionDays ?? 30;
      const expiring = app.galleryMoments.filter((m: any) => !m.isPermanent && keep - getMomentAgeDays(m.serviceDate) <= 5);
      add(expiring.length > 0 && {
        id: 'gallery-expiring',
        title: `${plural(expiring.length, 'gallery item')} about to be removed`,
        detail: `Older than ${keep - 5} days. Keep the best ones permanently.`,
        to: '/dashboard/gallery',
        tone: 'urgent',
      });
      const fe = app.featuredEvent;
      add(fe?.date && daysUntil(fe.date) < 0 && {
        id: 'featured-past',
        title: 'The homepage still features a past event',
        detail: `"${fe.title}" has ended. Choose the next one.`,
        to: '/dashboard/highlights',
        tone: 'urgent',
      });
    }

    if (role === ROLES.SECRETARY) {
      const fresh = app.contactMessages.filter((m: any) => m.status === 'New');
      add(fresh.length > 0 && {
        id: 'messages-new',
        title: `${plural(fresh.length, 'new message')} in the inbox`,
        detail: `Latest from ${fresh[0].name}: ${fresh[0].subject}`,
        to: '/dashboard/messages',
        tone: 'urgent',
      });
      const soon = app.events.filter((e: any) => {
        const d = daysUntil(e.date);
        return d >= 0 && d <= 7;
      });
      add(soon.length > 0 && {
        id: 'events-soon',
        title: `${plural(soon.length, 'event')} this week`,
        detail: soon.map((e: any) => e.title).join(', '),
        to: '/dashboard/events',
        tone: 'normal',
      });
      const pendingPartners = app.partners.filter((p: any) => /pending/i.test(p.status));
      add(pendingPartners.length > 0 && {
        id: 'partners-pending',
        title: `${plural(pendingPartners.length, 'partner')} waiting to be welcomed`,
        detail: 'New partnership sign-ups from the website.',
        to: '/dashboard/messages',
        tone: 'normal',
      });
    }

    if (role === ROLES.ASSISTANT_PASTOR) {
      const pending = app.appointments.filter((a: any) => a.status === 'Pending');
      add(pending.length > 0 && {
        id: 'appointments-pending',
        title: `${plural(pending.length, 'appointment request')} to confirm`,
        detail: `${pending[0].name}: ${pending[0].reason}`,
        to: '/dashboard/appointments',
        tone: 'urgent',
      });
      const prayers = app.prayerRequests.filter((r: any) => /new/i.test(r.status));
      add(prayers.length > 0 && {
        id: 'prayer-new',
        title: `${plural(prayers.length, 'new prayer request')}`,
        detail: 'Received through the website.',
        to: '/dashboard/appointments',
        tone: 'normal',
      });
    }

    if (role === ROLES.SENIOR_PASTOR) {
      const drafts = [
        ...app.sermons.filter((s: any) => s.status !== 'published'),
        ...app.devotionals.filter((d: any) => d.status !== 'published'),
      ];
      add(drafts.length > 0 && {
        id: 'approve-content',
        title: `${plural(drafts.length, 'item')} waiting for your approval`,
        detail: 'Sermons and devotionals prepared by the teams.',
        to: '/dashboard/sermons',
        tone: 'urgent',
      });
      const ordinations = app.ordinations.filter((o: any) => !/granted/i.test(o.status));
      add(ordinations.length > 0 && {
        id: 'ordinations',
        title: `${plural(ordinations.length, 'ordination')} awaiting your blessing`,
        detail: ordinations.map((o: any) => o.candidateName).join(', '),
        to: '/dashboard',
        tone: 'normal',
      });
    }

    if (role === ROLES.SYSTEM_ADMIN) {
      const pending = app.workers.filter((w: any) => w.status === 'Pending');
      add(pending.length > 0 && {
        id: 'workers-pending',
        title: `${plural(pending.length, 'worker')} waiting for approval`,
        detail: pending.map((w: any) => w.name).join(', '),
        to: '/dashboard/workers',
        tone: 'urgent',
      });
    }

    return items;
  }, [app, role]);
}
