/**
 * Creates the first System Admin (run once, from your own computer):
 *   npm run create-admin -w server -- "Full Name" admin@email.com
 * The temporary password is emailed (or printed here until Resend is set up).
 */
import { DEPARTMENTS } from '@kfm/shared';
import { db } from '../src/db.js';
import { config } from '../src/config.js';
import { generateTempPassword, hashPassword } from '../src/auth/password.js';
import { sendWelcome } from '../src/mail.js';

const [name, rawEmail] = process.argv.slice(2);
const email = rawEmail?.trim().toLowerCase();
if (!name || !email || !email.includes('@')) {
  console.error('Usage: npm run create-admin -w server -- "Full Name" admin@email.com');
  process.exit(1);
}

const existing = await db.user.findUnique({ where: { email } });
if (existing) {
  console.error(`A worker with ${email} already exists (${existing.role}).`);
  process.exit(1);
}

const temp = generateTempPassword();
const user = await db.user.create({
  data: {
    name,
    email,
    role: 'SYSTEM_ADMIN',
    department: DEPARTMENTS.ADMIN,
    status: 'ACTIVE',
    approvedAt: new Date(),
    passwordHash: await hashPassword(temp),
    mustChangePassword: true,
    tempPasswordExpiresAt: new Date(Date.now() + config.tempPasswordDays * 86_400_000),
  },
});
await sendWelcome(user, 'System Admin', temp);
console.log(`\nSystem Admin created: ${name} <${email}>`);
if (config.resendApiKey) console.log('The sign-in details were emailed.');
await db.$disconnect();
