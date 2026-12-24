/**
 * Sets each event's "seats taken" to the seats people actually registered for.
 *   npm run recount-seats -w server
 * Safe to run any time (e.g. if a count ever drifts).
 */
import { db } from '../src/db.js';

const events = await db.event.findMany({ select: { id: true, title: true, registeredCount: true } });
const sums = await db.eventRegistration.groupBy({ by: ['eventId'], _sum: { tickets: true } });
const real = new Map(sums.map((s) => [s.eventId, s._sum.tickets ?? 0]));

for (const e of events) {
  const seats = real.get(e.id) ?? 0;
  if (seats !== e.registeredCount) {
    await db.event.update({ where: { id: e.id }, data: { registeredCount: seats } });
    console.log(`${e.title}: ${e.registeredCount} -> ${seats}`);
  }
}
console.log('Seat counts now match the registrations.');
await db.$disconnect();
