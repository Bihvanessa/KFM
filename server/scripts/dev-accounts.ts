/**
 * Test accounts, one per team, for trying the dashboard before real workers are added.
 *   npm run dev-accounts -w server            create them
 *   npm run dev-accounts -w server -- --remove   delete them (do this before launch)
 * Refuses to run when NODE_ENV=production.
 */
import type { Role } from '@prisma/client';
import { db } from '../src/db.js';
import { hashPassword } from '../src/auth/password.js';

if (process.env.NODE_ENV === 'production') {
  console.error('Test accounts are never created in production.');
  process.exit(1);
}

const PASSWORD = 'Test-Church-2026';
const MARK = 'TEST ACCOUNT - delete before launch';
const ACCOUNTS: { name: string; email: string; role: Role; department: string }[] = [
  { name: 'Samuel Tanyi', email: 'media@kfm.test', role: 'MEDIA', department: 'Media & Tech' },
  { name: 'Brenda Nkem', email: 'secretary@kfm.test', role: 'SECRETARY', department: 'Secretariat & Records' },
  { name: 'Pastor Mary Fon', email: 'pastoral@kfm.test', role: 'ASSISTANT_PASTOR', department: 'Pastoral & Discipleship' },
  { name: 'Lead Pastor (test)', email: 'pastor@kfm.test', role: 'SENIOR_PASTOR', department: 'Executive Leadership' },
  { name: 'Treasurer (test)', email: 'treasurer@kfm.test', role: 'TREASURER', department: 'Finance & Treasury' },
  { name: 'Admin (test)', email: 'admin@kfm.test', role: 'SYSTEM_ADMIN', department: 'System Administration' },
];

if (process.argv.includes('--remove')) {
  const { count } = await db.user.deleteMany({ where: { notes: MARK } });
  console.log(`Removed ${count} test account(s).`);
} else {
  const passwordHash = await hashPassword(PASSWORD);
  for (const a of ACCOUNTS) {
    await db.user.upsert({
      where: { email: a.email },
      update: { passwordHash, status: 'ACTIVE', mustChangePassword: false, failedLoginCount: 0, lockedUntil: null },
      create: { ...a, passwordHash, status: 'ACTIVE', mustChangePassword: false, approvedAt: new Date(), notes: MARK },
    });
  }
  console.log(`\nTest accounts ready (password for all: ${PASSWORD}):`);
  for (const a of ACCOUNTS) console.log(`  ${a.role.padEnd(17)} ${a.email}`);
}
await db.$disconnect();
