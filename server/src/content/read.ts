import type { Appointment, ContactMessage, Donation, EventRegistration, FinanceEntry, GalleryMoment, User } from '@prisma/client';
import { APPOINTMENT_WITH } from '@kfm/shared';
import { db } from '../db.js';
import { hasPermission } from '../roles.js';
import { clean, stamp, todayWat } from './shared.js';

/* ───────── How each record is sent to the website ───────── */

const withoutNote = <T extends { reviewNote?: string | null }>(row: T) => {
  const { reviewNote: _n, ...rest } = clean(row) as T;
  return rest;
};

export const out = {
  sermon: (r: Parameters<typeof clean>[0]) => clean(r),
  event: (r: Parameters<typeof clean>[0]) => clean(r),
  registration: (r: EventRegistration, eventTitle: string) => ({
    ...clean(r),
    registeredAt: stamp(r.registeredAt),
    checkedInAt: r.checkedInAt ? stamp(r.checkedInAt) : null,
    eventTitle,
  }),
  finance: (r: FinanceEntry) => {
    const { recordedById: _id, ...rest } = clean(r) as FinanceEntry;
    return { ...rest, recordedAt: stamp(r.createdAt) };
  },
  /** A confirmed online gift, shown in the finance reports as money in (never edited by hand). */
  gift: (d: Donation) => ({
    id: d.id,
    kind: 'income' as const,
    date: stamp(d.createdAt).slice(0, 10),
    amount: d.amount,
    category: d.purpose,
    party: d.donorName,
    method: `Online (${d.paymentMethod})`,
    reference: d.providerTransId ?? '',
    note: '',
    recordedBy: 'Website',
    recordedAt: stamp(d.createdAt),
    online: true,
  }),
  appointment: (r: Appointment, withPrivateNotes = true) => {
    const { pastorNote, ...rest } = clean(r) as Appointment;
    return { ...rest, submittedAt: stamp(r.submittedAt), ...(withPrivateNotes && pastorNote ? { pastorNote } : {}) };
  },
  message: (r: ContactMessage) => ({ ...clean(r), submittedAt: stamp(r.submittedAt) }),
  /** A prayer request, new visitor, disciple or partner, as the team that follows them up sees it. */
  followUp: (r: { id: string; submittedAt?: Date; registeredAt?: Date; createdAt?: Date } & Record<string, unknown>) => {
    const { submittedAt: _s, registeredAt: _r, ...rest } = clean(r) as Record<string, unknown>;
    const when = r.submittedAt ?? r.registeredAt ?? r.createdAt ?? new Date();
    return { ...rest, submittedAt: stamp(when), ...(r.registeredAt ? { reference: r.id.slice(-6).toUpperCase() } : {}) };
  },
  moment: (r: GalleryMoment) => ({ ...clean(r), uploadedAt: stamp(r.createdAt) }),
  single: <T extends { updatedAt: Date }>(r: T) => ({ ...clean(r), updatedAt: stamp(r.updatedAt) }),
};

/** Shown when a homepage record has never been filled in (the section stays hidden). */
const EMPTY_FEATURED = { isVisible: false, eyebrow: '', title: '', date: '2000-01-01', startTime: '00:00', venue: '', poster: '' };
const EMPTY_PROGRAM = { isVisible: false, title: '', startDate: '2000-01-01', endDate: '2000-01-01' };
const EMPTY_LIVESTREAM = { title: 'Sunday Service Live', embedUrl: '', isLive: false };
const DEFAULT_RETENTION = { autoDeleteEnabled: true, retentionDays: 30, allowPermanentPreserve: true };

/** Everything the public website shows. No personal data, no drafts, nothing hidden. */
export async function siteBundle() {
  const today = todayWat();
  const [sermons, clips, events, staff, devotionals, announcements, featured, program, cards, live, moments, retention] = await Promise.all([
    db.sermon.findMany({ where: { status: 'published' }, orderBy: { date: 'desc' } }),
    db.shortClip.findMany({ orderBy: { createdAt: 'desc' } }),
    // Cancelled events stay listed (marked as cancelled) so people who registered see it
    db.event.findMany({ where: { status: { in: ['published', 'cancelled'] } }, orderBy: { date: 'asc' } }),
    db.staffMember.findMany({ where: { isVisible: true }, orderBy: { displayOrder: 'asc' } }),
    db.devotional.findMany({
      where: { status: 'published', showOnWebsite: true, date: { lte: today } },
      orderBy: { date: 'desc' },
      take: 30,
    }),
    db.announcement.findMany({
      where: { status: 'active', showOnWebsite: true, startDate: { lte: today }, endDate: { gte: today } },
      orderBy: { startDate: 'desc' },
    }),
    db.featuredEvent.findUnique({ where: { key: 'main' } }),
    db.ongoingProgram.findUnique({ where: { key: 'main' } }),
    db.promoCard.findMany({ where: { isVisible: true }, orderBy: { order: 'asc' } }),
    db.livestream.findUnique({ where: { key: 'main' } }),
    db.galleryMoment.findMany({ orderBy: { serviceDate: 'desc' } }),
    db.gallerySettings.findUnique({ where: { key: 'main' } }),
  ]);

  return {
    sermons: sermons.map(withoutNote),
    shortVideos: clips.map(clean),
    events: events.map(withoutNote),
    staff: staff.map(clean),
    devotionals: devotionals.map(clean),
    announcements: announcements.map(clean),
    featuredEvent: featured ? out.single(featured) : EMPTY_FEATURED,
    ongoingProgram: program ? out.single(program) : EMPTY_PROGRAM,
    promoCards: cards.map(clean),
    livestream: live ? out.single(live) : EMPTY_LIVESTREAM,
    galleryMoments: moments.map(out.moment),
    galleryRetentionSettings: retention ? clean(retention) : DEFAULT_RETENTION,
  };
}

/**
 * The full lists a signed-in worker may see, on top of the public ones.
 * Only the lists the role has rights to are included; the rest stay as the public versions.
 */
export async function dashboardBundle(user: User) {
  const can = (...p: Parameters<typeof hasPermission>[1][]) => hasPermission(user.role, ...p);
  const bundle: Record<string, unknown> = {};
  const jobs: Promise<void>[] = [];
  const add = (key: string, load: () => Promise<unknown>) => jobs.push(load().then((v) => void (bundle[key] = v)));

  // Drafts are only for the Media Team (it publishes without an approval step)
  // Current announcements for every worker (including the ones marked "Workers only"), shown on the overview
  add('teamNotices', async () => {
    const today = todayWat();
    const rows = await db.announcement.findMany({
      where: { status: 'active', startDate: { lte: today }, endDate: { gte: today } },
      orderBy: { startDate: 'desc' },
      take: 5,
    });
    return rows.map((a) => ({ id: a.id, title: a.title, message: a.message, priority: a.priority, showOnWebsite: a.showOnWebsite, endDate: a.endDate }));
  });

  // Devotionals kept for the workers (not on the website) reach every worker's overview
  add('teamDevotionals', async () => {
    const today = todayWat();
    const rows = await db.devotional.findMany({
      where: { status: 'published', showOnWebsite: false, date: { lte: today } },
      orderBy: { date: 'desc' },
      take: 3,
    });
    return rows.map((d) => ({ id: d.id, title: d.title, author: d.author, date: d.date, passage: d.passage, content: d.content }));
  });

  if (can('sermons.manage'))
    add('sermons', async () => (await db.sermon.findMany({ orderBy: { date: 'desc' } })).map(out.sermon));

  if (can('events.manage'))
    add('events', async () => (await db.event.findMany({ orderBy: { date: 'asc' } })).map(out.event));

  // People's names and numbers: only the Secretariat (and the Lead Pastor, read-only). The Media Team sees seat counts.
  if (can('registrations.manage', 'registrations.view'))
    add('eventRegistrations', async () => {
      const rows = await db.eventRegistration.findMany({ orderBy: { registeredAt: 'desc' }, include: { event: { select: { title: true } } } });
      return rows.map(({ event, ...r }) => out.registration(r, event.title));
    });

  if (can('staff.manage')) add('staff', async () => (await db.staffMember.findMany({ orderBy: { displayOrder: 'asc' } })).map(clean));

  if (can('devotionals.manage', 'content.approve'))
    add('devotionals', async () => (await db.devotional.findMany({ orderBy: { date: 'desc' } })).map(clean));

  if (can('announcements.manage', 'content.approve'))
    add('announcements', async () => (await db.announcement.findMany({ orderBy: { startDate: 'desc' } })).map(clean));

  if (can('highlights.manage')) add('promoCards', async () => (await db.promoCard.findMany({ orderBy: { order: 'asc' } })).map(clean));

  if (can('appointments.manage'))
    add('appointments', async () => (await db.appointment.findMany({ orderBy: { submittedAt: 'desc' } })).map((a) => out.appointment(a)));
  else if (can('appointments.view'))
    // The Lead Pastor reads only the requests to meet the Senior Pastor, without Pastoral Care's private notes.
    add('appointments', async () =>
      (await db.appointment.findMany({ where: { meetWith: APPOINTMENT_WITH[0] }, orderBy: { submittedAt: 'desc' } })).map((a) =>
        out.appointment(a, false),
      ),
    );

  if (can('finance.manage', 'donations.view'))
    add('finance', async () => {
      const [entries, gifts] = await Promise.all([
        db.financeEntry.findMany({ orderBy: [{ date: 'desc' }, { createdAt: 'desc' }] }),
        db.donation.findMany({ where: { status: 'COMPLETED' }, orderBy: { createdAt: 'desc' } }),
      ]);
      return [...entries.map(out.finance), ...gifts.map(out.gift)].sort((a, b) => b.date.localeCompare(a.date));
    });

  // Prayer requests are confidential: Pastoral Care only
  if (can('prayer.manage'))
    add('prayerRequests', async () => (await db.prayerRequest.findMany({ orderBy: { submittedAt: 'desc' } })).map(out.followUp));
  if (can('newcomers.manage'))
    add('newcomers', async () => (await db.connectCard.findMany({ orderBy: { submittedAt: 'desc' } })).map(out.followUp));
  if (can('discipleship.manage'))
    add('disciples', async () => (await db.disciple.findMany({ orderBy: { createdAt: 'desc' } })).map(out.followUp));
  if (can('partners.manage'))
    add('partners', async () => (await db.partner.findMany({ orderBy: { registeredAt: 'desc' } })).map(out.followUp));
  else if (can('partners.view'))
    // Read-only: without the Secretariat's private notes
    add('partners', async () => (await db.partner.findMany({ orderBy: { registeredAt: 'desc' } })).map((p) => ({ ...out.followUp(p), note: null })));

  if (can('contact.manage'))
    add('contactMessages', async () => (await db.contactMessage.findMany({ orderBy: { submittedAt: 'desc' } })).map(out.message));

  // Mailbox: how many received emails nobody has opened yet (the list itself loads on the Mailbox page)
  if (can('mail.manage'))
    add('mailNew', async () => {
      const where = { direction: 'in', status: 'new' };
      const [count, latest] = await Promise.all([
        db.mailMessage.count({ where }),
        db.mailMessage.findFirst({ where, orderBy: { createdAt: 'desc' }, select: { fromName: true, fromEmail: true, subject: true } }),
      ]);
      return { count, latestFrom: latest ? latest.fromName || latest.fromEmail : null, latestSubject: latest?.subject ?? null };
    });

  await Promise.all(jobs);
  return bundle;
}
