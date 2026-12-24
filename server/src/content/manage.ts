import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { FINANCE_KINDS, type Permission } from '@kfm/shared';
import { db } from '../db.js';
import { audit, fail } from '../http.js';
import { hasPermission, ROLE_LABEL } from '../roles.js';
import { requirePermission, type AuthVars } from '../auth/guard.js';
import { clean, day, email, hhmm, image, isResponse, link, phone, readBody, required, stamp, text, todayWat, validId } from './shared.js';
import { dashboardBundle, out } from './read.js';
import { leftBehind, removeFiles } from '../uploads/cloudinary.js';

/**
 * Dashboard changes. Every route checks the worker's role on the server (the page hiding a
 * button is only a convenience), and every change is written to the activity log.
 */
export const manageRoutes = new Hono<AuthVars>();

type Row = Record<string, unknown> & { id: string };
/** The few Prisma calls the shared helpers need (each model has them). */
type Delegate = {
  findUnique(a: { where: { id: string } }): Promise<Row | null>;
  create(a: { data: Record<string, unknown> }): Promise<Row>;
  update(a: { where: { id: string }; data: Record<string, unknown> }): Promise<Row>;
  delete(a: { where: { id: string } }): Promise<Row>;
};
const model = (d: unknown) => d as Delegate;

const notFound = (c: Context, what: string) => fail(c, 404, `This ${what} no longer exists. Reload the page.`);

/* ───────── Everything this worker may see (loaded when the dashboard opens) ───────── */
manageRoutes.get('/', requirePermission('dashboard.view'), async (c) => c.json(await dashboardBundle(c.get('user'))));

/* Recent changes by the worker's own team, for the overview page */
manageRoutes.get('/activity', requirePermission('dashboard.view'), async (c) => {
  const user = c.get('user');
  const rows = await db.activityLog.findMany({
    where: { role: ROLE_LABEL[user.role], NOT: { entity: 'Sign-in' } },
    orderBy: { createdAt: 'desc' },
    take: 6,
  });
  return c.json({
    logs: rows.map((l) => ({ id: l.id, user: l.userName, role: l.role, action: l.action, entity: l.entity, description: l.description, timestamp: stamp(l.createdAt) })),
  });
});

/* ───────── Add / edit / delete, shared by most lists ───────── */

function crud(cfg: {
  path: string;
  delegate: unknown;
  perm: Permission;
  what: string; // "sermon", used in messages and the log
  fields: z.ZodObject;
  /** Extra values set by the server when a record is created. */
  onCreate?: (c: Context<AuthVars>, body: Record<string, unknown>) => Promise<Record<string, unknown>> | Record<string, unknown>;
  /** Extra check before saving (return a message to refuse). */
  check?: (data: Record<string, unknown>, existing?: Row) => string | null;
  name: (row: Row) => string;
  send?: (row: Row) => unknown;
  /** Fields only changed through their own route (e.g. approval status). */
  fixed?: string[];
  skipCreate?: boolean;
}) {
  const d = model(cfg.delegate);
  const send = cfg.send ?? ((r: Row) => clean(r));
  const what = cfg.what;
  const Cap = what[0]!.toUpperCase() + what.slice(1);
  const editable = cfg.fixed?.length
    ? cfg.fields.omit(Object.fromEntries(cfg.fixed.map((k) => [k, true])) as Record<string, true> & Record<number, never>)
    : cfg.fields;

  if (!cfg.skipCreate)
    manageRoutes.post(`/${cfg.path}`, requirePermission(cfg.perm), async (c) => {
      const body = await readBody(c, cfg.fields);
      if (isResponse(body)) return body;
      const problem = cfg.check?.(body);
      if (problem) return fail(c, 400, problem);
      const extra = cfg.onCreate ? await cfg.onCreate(c, body) : {};
      const row = await d.create({ data: { ...body, ...extra } });
      await audit(c.get('user'), `Added ${what}`, cfg.name(row), `New ${what}`);
      return c.json({ item: send(row) }, 201);
    });

  manageRoutes.patch(`/${cfg.path}/:id`, requirePermission(cfg.perm), async (c) => {
    const id = c.req.param('id');
    if (!validId(id)) return notFound(c, what);
    const body = await readBody(c, editable.partial());
    if (isResponse(body)) return body;
    const existing = await d.findUnique({ where: { id } });
    if (!existing) return notFound(c, what);
    const problem = cfg.check?.({ ...existing, ...body }, existing);
    if (problem) return fail(c, 400, problem);
    const row = await d.update({ where: { id }, data: body });
    void removeFiles(leftBehind(existing, body)); // a replaced picture is deleted from storage
    const changed = Object.keys(body);
    await audit(c.get('user'), `Updated ${what}`, cfg.name(row), changed.length ? `Changed ${changed.join(', ')}` : 'Saved');
    return c.json({ item: send(row) });
  });

  manageRoutes.delete(`/${cfg.path}/:id`, requirePermission(cfg.perm), async (c) => {
    const id = c.req.param('id');
    if (!validId(id)) return notFound(c, what);
    const existing = await d.findUnique({ where: { id } });
    if (!existing) return notFound(c, what);
    await d.delete({ where: { id } });
    void removeFiles(leftBehind(existing));
    await audit(c.get('user'), `Deleted ${what}`, cfg.name(existing), `${Cap} removed`);
    return c.json({ ok: true });
  });
}

/**
 * Sermons and events: the team saves drafts and sends them for approval; only the Lead Pastor
 * publishes, or sends them back with a note.
 */
function approvalRoute(cfg: { path: string; delegate: unknown; perm: Permission; what: string; team: string }) {
  const d = model(cfg.delegate);
  manageRoutes.post(`/${cfg.path}/:id/status`, requirePermission(cfg.perm, 'content.approve'), async (c) => {
    const user = c.get('user');
    const id = c.req.param('id');
    if (!validId(id)) return notFound(c, cfg.what);
    const body = await readBody(c, z.object({ status: z.enum(['draft', 'pending', 'published']), note: text(1000).optional() }));
    if (isResponse(body)) return body;
    const team = hasPermission(user.role, cfg.perm);
    const approver = hasPermission(user.role, 'content.approve');
    if (body.status === 'published' && !approver) return fail(c, 403, `Only the Lead Pastor can publish a ${cfg.what}. Send it for approval instead.`);
    if (body.status === 'pending' && !team) return fail(c, 403, `The ${cfg.team} sends a ${cfg.what} for approval.`);

    const existing = await d.findUnique({ where: { id } });
    if (!existing) return notFound(c, cfg.what);
    const row = await d.update({
      where: { id },
      data: { status: body.status, reviewNote: body.status === 'draft' && body.note ? body.note : null },
    });
    const action = { pending: `Sent ${cfg.what} for approval`, published: `Approved ${cfg.what}`, draft: body.note ? `Returned ${cfg.what}` : `Moved ${cfg.what} to drafts` }[body.status];
    await audit(user, action, String(row.title), body.note || `Status: ${body.status}`);
    return c.json({ item: clean(row) });
  });
}

/* ───────── Sermons & short clips (Media Team; the Lead Pastor approves) ───────── */

const sermonFields = z.object({
  title: required(200),
  speaker: text(120).optional(),
  date: day,
  series: text(120).optional(),
  category: text(80).optional(),
  scripture: text(200).optional(),
  description: text(8000).optional(),
  audioUrl: link.optional(),
  videoUrl: link.optional(),
  thumbnail: image.optional(),
  duration: text(40).optional(),
  status: z.enum(['draft', 'pending']).optional(),
});
crud({
  path: 'sermons',
  delegate: db.sermon,
  perm: 'sermons.manage',
  what: 'sermon',
  fields: sermonFields,
  fixed: ['status'],
  onCreate: (c, b) => ({ speaker: b.speaker ?? '', description: b.description ?? '', status: b.status ?? 'pending', createdById: c.get('user').id }),
  name: (r) => String(r.title),
});
approvalRoute({ path: 'sermons', delegate: db.sermon, perm: 'sermons.manage', what: 'sermon', team: 'Media Team' });

crud({
  path: 'clips',
  delegate: db.shortClip,
  perm: 'sermons.manage',
  what: 'short clip',
  fields: z.object({
    title: required(200),
    speaker: text(120).optional(),
    duration: text(40).optional(),
    topic: text(120).optional(),
    excerpt: text(1000).optional(),
    youtubeFullUrl: link.optional(),
    embedUrl: link.optional(),
    thumbnail: image.optional(),
    views: text(20).optional(),
  }),
  onCreate: (_c, b) => ({ speaker: b.speaker ?? '' }),
  name: (r) => String(r.title),
});

/* ───────── Events (Media Team; the Lead Pastor approves) ───────── */

crud({
  path: 'events',
  delegate: db.event,
  perm: 'events.manage',
  what: 'event',
  fields: z.object({
    title: required(200),
    date: day,
    time: text(20).optional(),
    location: text(300).optional(),
    isOnline: z.boolean().optional(),
    meetingLink: link.optional(),
    description: text(8000).optional(),
    category: text(80).optional(),
    banner: image.optional(),
    maxCapacity: z.coerce.number().int().min(0).max(100_000).nullable().optional(),
    status: z.enum(['draft', 'pending']).optional(),
  }),
  fixed: ['status'],
  onCreate: (c, b) => ({ location: b.location ?? '', description: b.description ?? '', status: b.status ?? 'pending', createdById: c.get('user').id }),
  name: (r) => String(r.title),
});
approvalRoute({ path: 'events', delegate: db.event, perm: 'events.manage', what: 'event', team: 'Media Team' });

/* ───────── Event registrations (Secretariat; the Lead Pastor only reads) ───────── */

const seatsLeftMessage = (left: number) => (left > 0 ? `Only ${left} seat${left === 1 ? '' : 's'} left.` : 'This event is full.');

/* Someone who registered by phone or at the door */
manageRoutes.post('/registrations', requirePermission('registrations.manage'), async (c) => {
  const body = await readBody(
    c,
    z.object({
      eventId: z.string().refine(validId, 'Choose the event.'),
      name: required(120),
      phone: phone.regex(/^[+\d\s().-]*$/, 'Enter a valid phone number.').optional(),
      email: email.or(z.literal('')).optional(),
      tickets: z.coerce.number().int().min(1).max(50),
    }),
  );
  if (isResponse(body)) return body;
  if (!body.phone && !body.email) return fail(c, 400, 'Add a phone number or an email, so the person can be reached.');
  const event = await db.event.findUnique({ where: { id: body.eventId } });
  if (!event || event.status !== 'published') return notFound(c, 'event');

  // Same rule as the website: take the seats in one step so two people can't take the last one
  const seats = await db.event.updateMany({
    where: { id: event.id, ...(event.maxCapacity ? { registeredCount: { lte: event.maxCapacity - body.tickets } } : {}) },
    data: { registeredCount: { increment: body.tickets } },
  });
  if (seats.count === 0) return fail(c, 409, seatsLeftMessage(Math.max(0, (event.maxCapacity ?? 0) - event.registeredCount)));

  const user = c.get('user');
  const row = await db.eventRegistration.create({
    data: { eventId: event.id, name: body.name, phone: body.phone ?? '', email: body.email ?? '', tickets: body.tickets, addedBy: user.name },
  });
  await audit(user, 'Added registration', event.title, `${row.name} (${row.tickets} seat${row.tickets === 1 ? '' : 's'}), added by hand`);
  return c.json({ registration: out.registration(row, event.title), registeredCount: event.registeredCount + row.tickets }, 201);
});

/* Ticked in at the door (or un-ticked). Not written to the activity log: there can be hundreds on the day. */
manageRoutes.patch('/registrations/:id', requirePermission('registrations.manage'), async (c) => {
  const id = c.req.param('id');
  if (!validId(id)) return notFound(c, 'registration');
  const body = await readBody(c, z.object({ checkedIn: z.boolean() }));
  if (isResponse(body)) return body;
  const existing = await db.eventRegistration.findUnique({ where: { id }, include: { event: { select: { title: true } } } });
  if (!existing) return notFound(c, 'registration');
  const row = await db.eventRegistration.update({ where: { id }, data: { checkedInAt: body.checkedIn ? new Date() : null } });
  return c.json({ registration: out.registration(row, existing.event.title) });
});

/* Remove a registration: the seats become free again */
manageRoutes.delete('/registrations/:id', requirePermission('registrations.manage'), async (c) => {
  const id = c.req.param('id');
  if (!validId(id)) return notFound(c, 'registration');
  const existing = await db.eventRegistration.findUnique({ where: { id }, include: { event: { select: { title: true, registeredCount: true } } } });
  if (!existing) return notFound(c, 'registration');
  const freed = Math.min(existing.tickets, existing.event.registeredCount);
  const [, event] = await db.$transaction([
    db.eventRegistration.delete({ where: { id } }),
    db.event.update({ where: { id: existing.eventId }, data: { registeredCount: { decrement: freed } } }),
  ]);
  await audit(c.get('user'), 'Removed registration', existing.event.title, `${existing.name} (${existing.tickets} seat${existing.tickets === 1 ? '' : 's'} freed)`);
  return c.json({ ok: true, eventId: existing.eventId, registeredCount: event.registeredCount });
});

/* ───────── Church finances (Treasurer; the Lead Pastor only reads) ───────── */

const XAF = (n: unknown) => `${Number(n).toLocaleString('en-US')} XAF`;
crud({
  path: 'finance',
  delegate: db.financeEntry,
  perm: 'finance.manage',
  what: 'finance record',
  fields: z.object({
    kind: z.enum(FINANCE_KINDS),
    date: day,
    amount: z.coerce.number().int('Use a whole amount in XAF.').min(1, 'Enter the amount.').max(10_000_000_000),
    category: required(80),
    party: text(200).optional(),
    method: text(60).optional(),
    reference: text(80).optional(),
    note: text(1000).optional(),
  }),
  check: (d) => (String(d.date) > todayWat() ? 'The date cannot be in the future.' : null),
  onCreate: (c) => ({ recordedById: c.get('user').id, recordedBy: c.get('user').name }),
  name: (r) => `${r.kind === 'expense' ? 'Money out' : 'Money in'}: ${XAF(r.amount)}, ${r.category}`,
  send: (r) => out.finance(r as never),
});

/* ───────── Announcements (Secretariat) ───────── */

crud({
  path: 'announcements',
  delegate: db.announcement,
  perm: 'announcements.manage',
  what: 'announcement',
  fields: z.object({
    title: required(200),
    message: required(3000),
    startDate: day,
    endDate: day,
    priority: z.enum(['High', 'Medium', 'Low']).optional(),
    status: z.enum(['active', 'inactive']).optional(),
    showOnWebsite: z.boolean().optional(),
  }),
  check: (a) => (String(a.endDate) < String(a.startDate) ? 'The last day must be on or after the first day.' : null),
  onCreate: (c) => ({ createdById: c.get('user').id }),
  name: (r) => String(r.title),
});

/* ───────── Devotionals (Pastoral Care) ───────── */

crud({
  path: 'devotionals',
  delegate: db.devotional,
  perm: 'devotionals.manage',
  what: 'devotional',
  fields: z.object({
    title: required(200),
    author: text(120).optional(),
    date: day,
    passage: text(200).optional(),
    content: required(20_000),
    status: z.enum(['draft', 'published']).optional(),
    showOnWebsite: z.boolean().optional(),
  }),
  onCreate: (c, b) => ({ author: b.author ?? c.get('user').name, status: b.status ?? 'published', createdById: c.get('user').id }),
  name: (r) => String(r.title),
});

/* ───────── Staff & leadership on the About page (Pastoral Care) ───────── */

crud({
  path: 'staff',
  delegate: db.staffMember,
  perm: 'staff.manage',
  what: 'staff profile',
  fields: z.object({
    name: required(120),
    role: text(160).optional(),
    photo: image.optional(),
    bio: text(4000).optional(),
    email: z.string().trim().toLowerCase().email().max(200).or(z.literal('')).optional(),
    isVisible: z.boolean().optional(),
  }),
  onCreate: async (_c, b) => {
    const last = await db.staffMember.findFirst({ orderBy: { displayOrder: 'desc' } });
    return { role: b.role ?? '', displayOrder: (last?.displayOrder ?? 0) + 1, isVisible: b.isVisible ?? true };
  },
  name: (r) => String(r.name),
});

/* Move a profile up or down in the About page order */
manageRoutes.post('/staff/:id/move', requirePermission('staff.manage'), async (c) => {
  const body = await readBody(c, z.object({ dir: z.union([z.literal(-1), z.literal(1)]) }));
  if (isResponse(body)) return body;
  const list = await db.staffMember.findMany({ orderBy: { displayOrder: 'asc' } });
  const i = list.findIndex((s) => s.id === c.req.param('id'));
  const j = i + body.dir;
  if (i < 0) return notFound(c, 'staff profile');
  if (j >= 0 && j < list.length) {
    [list[i], list[j]] = [list[j]!, list[i]!];
    // Renumber everyone 1, 2, 3 … so the order stays clean
    await db.$transaction(list.map((s, n) => db.staffMember.update({ where: { id: s.id }, data: { displayOrder: n + 1 } })));
    await audit(c.get('user'), 'Reordered staff', list[j]!.name, body.dir < 0 ? 'Moved up' : 'Moved down');
  }
  const fresh = await db.staffMember.findMany({ orderBy: { displayOrder: 'asc' } });
  return c.json({ items: fresh.map(clean) });
});

/* ───────── Homepage highlights (Media Team) ───────── */

const featuredFields = z.object({
  isVisible: z.boolean(),
  eyebrow: text(80),
  title: required(200),
  subtitle: text(600),
  ministers: text(300),
  date: day,
  startTime: hhmm,
  endTime: hhmm.or(z.literal('')),
  venue: text(200),
  address: text(300),
  poster: image,
  registerLink: link,
});
manageRoutes.put('/featured-event', requirePermission('highlights.manage'), async (c) => {
  const body = await readBody(c, featuredFields.partial());
  if (isResponse(body)) return body;
  const user = c.get('user');
  const before = await db.featuredEvent.findUnique({ where: { key: 'main' } });
  const row = await db.featuredEvent.upsert({
    where: { key: 'main' },
    create: { title: '', date: todayWat(), startTime: '00:00', venue: '', ...body, key: 'main', updatedBy: user.name },
    update: { ...body, updatedBy: user.name },
  });
  void removeFiles(leftBehind(before, body));
  await audit(user, 'Updated featured event', row.title || 'Featured event', 'Homepage featured event changed');
  return c.json({ item: out.single(row) });
});

const programFields = z.object({
  isVisible: z.boolean(),
  title: required(200),
  focus: text(300),
  leader: text(200),
  startDate: day,
  endDate: day,
  poster: image,
  ctaLabel: text(60),
  ctaLink: link,
  joinOnWhatsApp: z.boolean(),
});
manageRoutes.put('/ongoing-program', requirePermission('highlights.manage'), async (c) => {
  const body = await readBody(c, programFields.partial());
  if (isResponse(body)) return body;
  const user = c.get('user');
  const current = await db.ongoingProgram.findUnique({ where: { key: 'main' } });
  const start = body.startDate ?? current?.startDate;
  const end = body.endDate ?? current?.endDate;
  if (start && end && end < start) return fail(c, 400, 'The last day must be on or after the first day.');
  const row = await db.ongoingProgram.upsert({
    where: { key: 'main' },
    create: { title: '', startDate: todayWat(), endDate: todayWat(), ...body, key: 'main', updatedBy: user.name },
    update: { ...body, updatedBy: user.name },
  });
  void removeFiles(leftBehind(current, body));
  await audit(user, 'Updated ongoing programme', row.title || 'Ongoing programme', 'Homepage programme changed');
  return c.json({ item: out.single(row) });
});

crud({
  path: 'promo-cards',
  delegate: db.promoCard,
  perm: 'highlights.manage',
  what: 'homepage card',
  fields: z.object({
    title: required(200),
    text: text(1000),
    image: image.refine((v) => v !== '', 'Choose a picture for the card.'),
    ctaLabel: text(60).optional(),
    ctaLink: link.optional(),
    kind: z.enum(['photo', 'poster']).optional(),
    isVisible: z.boolean().optional(),
    order: z.number().int().min(0).max(1000).optional(),
  }),
  onCreate: async () => ({ order: (await db.promoCard.count()) + 1 }),
  name: (r) => String(r.title),
});

/* ───────── Livestream (Media Team) ───────── */

manageRoutes.put('/livestream', requirePermission('livestream.manage'), async (c) => {
  const body = await readBody(c, z.object({ title: required(200), embedUrl: link, isLive: z.boolean(), viewers: z.number().int().min(0).nullable() }).partial());
  if (isResponse(body)) return body;
  const user = c.get('user');
  const row = await db.livestream.upsert({
    where: { key: 'main' },
    create: { title: 'Sunday Service Live', ...body, key: 'main', updatedBy: user.name },
    update: { ...body, updatedBy: user.name },
  });
  const action = 'isLive' in body ? (body.isLive ? 'Went live' : 'Ended livestream') : 'Updated livestream';
  await audit(user, action, row.title, 'isLive' in body ? (body.isLive ? 'Shown as LIVE on the website' : 'LIVE sign removed') : 'Changed the stream title or link');
  return c.json({ item: out.single(row) });
});

/* ───────── Service gallery (Media Team) ───────── */

const momentFields = z.object({
  title: required(200),
  caption: text(1000).optional(),
  mediaType: z.enum(['image', 'video']).optional(),
  mediaUrl: image.refine((v) => v !== '', 'Choose a photo or video.'),
  thumbnailUrl: image.optional(),
  duration: text(20).optional(),
  serviceDate: day,
  serviceType: text(120).optional(),
  category: text(120).optional(),
  isPermanent: z.boolean().optional(),
});
const retention = async () => (await db.gallerySettings.findUnique({ where: { key: 'main' } }))?.retentionDays ?? 30;

manageRoutes.post('/gallery', requirePermission('gallery.manage'), async (c) => {
  const body = await readBody(c, z.object({ items: z.array(momentFields).min(1).max(50) }));
  if (isResponse(body)) return body;
  const user = c.get('user');
  const days = await retention();
  const rows = await db.$transaction(
    body.items.map((m) =>
      db.galleryMoment.create({
        data: {
          ...m,
          uploadedBy: `${user.name} (${user.department})`,
          uploadedById: user.id,
          expiresInDays: m.isPermanent ? null : days,
        },
      }),
    ),
  );
  await audit(user, 'Added service media', rows[0]!.title, `${rows.length} item${rows.length === 1 ? '' : 's'} for the service on ${rows[0]!.serviceDate}`);
  return c.json({ items: rows.map(out.moment) }, 201);
});

crud({
  path: 'gallery',
  delegate: db.galleryMoment,
  perm: 'gallery.manage',
  what: 'gallery item',
  fields: momentFields.extend({ expiresInDays: z.number().int().min(1).max(3650).nullable().optional() }),
  skipCreate: true,
  send: (r) => out.moment(r as never),
  name: (r) => String(r.title),
});

manageRoutes.post('/gallery/delete-many', requirePermission('gallery.manage'), async (c) => {
  const body = await readBody(c, z.object({ ids: z.array(z.string().refine(validId)).min(1).max(500) }));
  if (isResponse(body)) return body;
  const going = await db.galleryMoment.findMany({ where: { id: { in: body.ids } } });
  const { count } = await db.galleryMoment.deleteMany({ where: { id: { in: body.ids } } });
  void removeFiles(going.flatMap((m) => leftBehind(m)));
  await audit(c.get('user'), 'Deleted service media', `${count} items`, 'Removed from the gallery');
  return c.json({ ok: true, count });
});

/* Clear everything older than the keep period, except items kept for good */
manageRoutes.post('/gallery/clear-old', requirePermission('gallery.manage'), async (c) => {
  const body = await readBody(c, z.object({ days: z.number().int().min(1).max(3650).optional() }));
  if (isResponse(body)) return body;
  const days = body.days ?? (await retention());
  const cutoff = new Date(Date.now() + 3_600_000 - days * 86_400_000).toISOString().slice(0, 10);
  const old = await db.galleryMoment.findMany({ where: { isPermanent: false, serviceDate: { lt: cutoff } } });
  if (old.length) await db.galleryMoment.deleteMany({ where: { id: { in: old.map((m) => m.id) } } });
  void removeFiles(old.flatMap((m) => leftBehind(m)));
  if (old.length) await audit(c.get('user'), 'Cleared old service media', `${old.length} items`, `Older than ${days} days`);
  return c.json({ ok: true, ids: old.map((m) => m.id) });
});

manageRoutes.put('/gallery-settings', requirePermission('gallery.manage'), async (c) => {
  const body = await readBody(c, z.object({ autoDeleteEnabled: z.boolean(), retentionDays: z.number().int().min(1).max(3650), allowPermanentPreserve: z.boolean() }).partial());
  if (isResponse(body)) return body;
  const row = await db.gallerySettings.upsert({ where: { key: 'main' }, create: { ...body, key: 'main' }, update: body });
  await audit(c.get('user'), 'Updated gallery keep period', `${row.retentionDays} days`, 'Changed how long service media is kept');
  return c.json({ item: clean(row) });
});

/* ───────── Appointments (Pastoral Care; the Lead Pastor only reads) ───────── */

manageRoutes.patch('/appointments/:id', requirePermission('appointments.manage'), async (c) => {
  const id = c.req.param('id');
  if (!validId(id)) return notFound(c, 'appointment');
  const body = await readBody(
    c,
    z
      .object({
        status: z.enum(['Pending', 'Confirmed', 'Completed', 'Cancelled']),
        confirmedDate: day,
        confirmedTime: hhmm,
        pastorNote: text(4000),
        cancelReason: text(1000),
      })
      .partial(),
  );
  if (isResponse(body)) return body;
  const existing = await db.appointment.findUnique({ where: { id } });
  if (!existing) return notFound(c, 'appointment');
  if (body.status === 'Confirmed' && !(body.confirmedDate ?? existing.confirmedDate)) return fail(c, 400, 'Choose the day you agreed on.');
  const row = await db.appointment.update({ where: { id }, data: body });
  // The log says who did what, never the reason for the visit or the private notes
  const changed = body.status ? `Marked as ${body.status}` : 'pastorNote' in body && Object.keys(body).length === 1 ? 'Updated private notes' : 'Updated details';
  await audit(c.get('user'), 'Updated appointment', row.name, changed);
  return c.json({ item: out.appointment(row) });
});

/* ───────── Contact messages (Secretariat) ───────── */

manageRoutes.patch('/messages/:id', requirePermission('contact.manage'), async (c) => {
  const id = c.req.param('id');
  if (!validId(id)) return notFound(c, 'message');
  const body = await readBody(c, z.object({ status: z.enum(['New', 'Read', 'Replied', 'Archived']) }));
  if (isResponse(body)) return body;
  const existing = await db.contactMessage.findUnique({ where: { id } });
  if (!existing) return notFound(c, 'message');
  const row = await db.contactMessage.update({ where: { id }, data: body });
  // Opening a message marks it read quietly
  if (body.status !== 'Read') await audit(c.get('user'), 'Updated contact message', `${row.name}: ${row.subject}`, `Marked as ${body.status}`);
  return c.json({ item: out.message(row) });
});

manageRoutes.delete('/messages/:id', requirePermission('contact.manage'), async (c) => {
  const id = c.req.param('id');
  if (!validId(id)) return notFound(c, 'message');
  const existing = await db.contactMessage.findUnique({ where: { id } });
  if (!existing) return notFound(c, 'message');
  await db.contactMessage.delete({ where: { id } });
  await audit(c.get('user'), 'Deleted contact message', `${existing.name}: ${existing.subject}`, 'Removed from the inbox');
  return c.json({ ok: true });
});
