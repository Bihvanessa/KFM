import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { contactMessageSchema, eventRegistrationSchema, makeAppointmentSchema } from '@kfm/shared';
import { db } from '../db.js';
import { audit, clientIp, fail, limiter } from '../http.js';
import { email, isResponse, phone, readBody, required, text, todayWat, validId } from './shared.js';
import { out, siteBundle } from './read.js';

const HOUR = 3_600_000;
/** Visitors don't sign in, so each form is limited per address to stop floods. A family on one Wi-Fi still fits easily. */
const formsByIp = limiter(15, HOUR);

const tooMany = (c: Context) => {
  const wait = formsByIp.hit(clientIp(c));
  return wait ? fail(c, 429, `You have sent a lot of forms. Please try again in ${Math.ceil(wait / 60)} minutes.`) : null;
};

/** The public website: read everything at once, and the forms visitors fill in. */
export const publicRoutes = new Hono();

publicRoutes.get('/site', async (c) => c.json(await siteBundle()));

/* Book an appointment (Pastoral Care confirms it) */
publicRoutes.post('/public/appointments', async (c) => {
  const limited = tooMany(c);
  if (limited) return limited;
  const body = await readBody(c, makeAppointmentSchema(todayWat()));
  if (isResponse(body)) return body;
  const row = await db.appointment.create({ data: { ...body, phone: body.phone ?? '', message: body.message ?? '' } });
  await audit(null, 'Appointment requested', 'Appointment', `${row.name} asked to meet the ${row.meetWith}`);
  return c.json({ appointment: out.appointment(row, false) }, 201);
});

/* Contact form → the Secretariat's inbox */
publicRoutes.post('/public/messages', async (c) => {
  const limited = tooMany(c);
  if (limited) return limited;
  const body = await readBody(c, contactMessageSchema);
  if (isResponse(body)) return body;
  const row = await db.contactMessage.create({ data: { ...body, phone: body.phone ?? '' } });
  await audit(null, 'Message received', 'Contact message', `${row.name}: ${row.subject}`);
  return c.json({ ok: true }, 201);
});

/* Prayer requests → Pastoral Care only (kept out of the Secretariat's inbox and out of the log text) */
publicRoutes.post('/public/prayer-requests', async (c) => {
  const limited = tooMany(c);
  if (limited) return limited;
  const body = await readBody(c, contactMessageSchema);
  if (isResponse(body)) return body;
  await db.prayerRequest.create({ data: { name: body.name, email: body.email, phone: body.phone || null, subject: body.subject, message: body.message } });
  await audit(null, 'Prayer request received', 'Prayer request', 'A prayer request came in from the website');
  return c.json({ ok: true }, 201);
});

/* Register for an event: only published, not yet past, and never more seats than the hall holds */
publicRoutes.post('/public/events/:id/register', async (c) => {
  const limited = tooMany(c);
  if (limited) return limited;
  const id = c.req.param('id');
  if (!validId(id)) return fail(c, 404, 'This event is no longer open for registration.');
  const body = await readBody(c, eventRegistrationSchema.omit({ eventId: true }));
  if (isResponse(body)) return body;

  const event = await db.event.findUnique({ where: { id } });
  if (!event || event.status !== 'published' || event.date < todayWat()) return fail(c, 404, 'This event is no longer open for registration.');

  // One registration per email per event (seats for the whole family go in one registration)
  const already = await db.eventRegistration.findFirst({ where: { eventId: id, email: body.email } });
  if (already)
    return fail(c, 409, `You are already registered for this event with ${already.tickets} seat${already.tickets === 1 ? '' : 's'}. To change it, please contact the church office.`);

  // Take the seats in one step, so two people can't grab the last seat at the same moment.
  const seats = await db.event.updateMany({
    where: {
      id,
      ...(event.maxCapacity ? { registeredCount: { lte: event.maxCapacity - body.tickets } } : {}),
    },
    data: { registeredCount: { increment: body.tickets } },
  });
  if (seats.count === 0) {
    const left = Math.max(0, (event.maxCapacity ?? 0) - event.registeredCount);
    return fail(c, 409, left ? `Only ${left} seat${left === 1 ? '' : 's'} left. Choose fewer seats.` : 'Sorry, this event is full.');
  }
  const row = await db.eventRegistration.create({ data: { eventId: id, name: body.name, email: body.email, phone: body.phone ?? '', tickets: body.tickets } });
  await audit(null, 'Event registration', event.title, `${row.name} registered (${row.tickets} seat${row.tickets === 1 ? '' : 's'})`);
  return c.json({ registration: out.registration(row, event.title) }, 201);
});

/* "I'm new" connect card from the About page */
publicRoutes.post('/public/connect-cards', async (c) => {
  const limited = tooMany(c);
  if (limited) return limited;
  const body = await readBody(
    c,
    z.object({ name: required(120), email, phone: phone.min(6), guestStatus: text(80).optional(), prayerRequest: text(3000).optional(), note: text(3000).optional() }),
  );
  if (isResponse(body)) return body;
  await db.connectCard.create({
    data: {
      name: body.name,
      email: body.email,
      phone: body.phone,
      guestStatus: body.guestStatus || 'First time visitor',
      prayerRequest: body.prayerRequest || body.note || null,
    },
  });
  await audit(null, 'Connect card received', 'Connect card', `${body.name} filled in a connect card`);
  return c.json({ ok: true }, 201);
});

/* School of Spiritual Foundation enrolment */
publicRoutes.post('/public/disciples', async (c) => {
  const limited = tooMany(c);
  if (limited) return limited;
  const body = await readBody(c, z.object({ name: required(120), email: email.optional().or(z.literal('')), phone: phone.optional(), armInterest: text(120).optional(), background: text(2000).optional() }));
  if (isResponse(body)) return body;
  await db.disciple.create({
    data: {
      name: body.name,
      email: body.email || null,
      phone: body.phone || null,
      currentStage: 'Stage 1: Confession & Salvation (Romans 10:9)',
      armInterest: body.armInterest || 'All 4 Arms',
      background: body.background || null,
      enrolledDate: todayWat(),
    },
  });
  await audit(null, 'Disciple enrolled', 'Discipleship', `${body.name} enrolled in the School of Spiritual Foundation`);
  return c.json({ ok: true }, 201);
});

/* Partnership form */
publicRoutes.post('/public/partners', async (c) => {
  const limited = tooMany(c);
  if (limited) return limited;
  const body = await readBody(
    c,
    z.object({ name: required(120), email, phone: phone.optional(), pillar: text(120).optional(), country: text(80).optional(), city: text(80).optional(), commitmentNotes: text(3000).optional() }),
  );
  if (isResponse(body)) return body;
  const row = await db.partner.create({
    data: {
      name: body.name,
      email: body.email,
      phone: body.phone || null,
      pillar: body.pillar || 'Intercessory & Prayer Partner',
      country: body.country || 'Cameroon',
      city: body.city || null,
      commitmentNotes: body.commitmentNotes || null,
    },
  });
  await audit(null, 'Partnership form received', 'Partner', `${row.name} · ${row.pillar}`);
  return c.json({ ok: true, reference: row.id.slice(-6).toUpperCase() }, 201);
});
