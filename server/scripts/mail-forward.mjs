// Sets where copies of received emails go:  npm run mail-forward -w server -- someone@gmail.com [another@gmail.com]
// With no address it shows the current setting.
import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();
const emails = process.argv.slice(2).map((a) => a.trim().toLowerCase()).filter(Boolean);
const bad = emails.find((e) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
if (bad) {
  console.error(`Not an email address: ${bad}`);
  process.exit(1);
}
if (emails.length) {
  await db.mailSettings.upsert({ where: { key: 'main' }, update: { forwardTo: emails, updatedBy: 'Setup' }, create: { key: 'main', forwardTo: emails, updatedBy: 'Setup' } });
}
const s = await db.mailSettings.findUnique({ where: { key: 'main' } });
console.log('Copies of new emails go to:', s?.forwardTo.join(', ') || 'nobody');
await db.$disconnect();
