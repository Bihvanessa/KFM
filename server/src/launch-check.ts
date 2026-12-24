import { config, isProd } from './config.js';
import { db } from './db.js';

/**
 * In production, refuse to start while something unsafe is left over from development.
 * Each problem is explained in plain words in the server log.
 */
export async function checkLaunchSafety() {
  if (!isProd) return;
  const problems: string[] = [];

  if (!config.appUrl.startsWith('https://')) problems.push('APP_URL must start with https:// (the real website address).');
  const local = config.allowedOrigins.filter((o) => !o.startsWith('https://'));
  if (local.length) problems.push(`ALLOWED_ORIGINS must only list https:// addresses. Remove: ${local.join(', ')}`);
  if (!config.resendApiKey) problems.push('RESEND_API_KEY is empty, so workers would never receive their login emails.');
  if (/resend\.dev/.test(config.mailFrom)) problems.push('MAIL_FROM still uses resend.dev. Use an address on your verified domain.');
  if (!config.cloudinary.ready) problems.push('CLOUDINARY_URL is empty, so workers could not upload photos or videos.');
  if (!config.trustProxy) problems.push('TRUST_PROXY=1 is needed on Render, or every visitor looks like the same IP and rate limits misfire.');

  const testAccounts = await db.user.count({ where: { email: { endsWith: '@kfm.test' } } });
  if (testAccounts) problems.push(`${testAccounts} test account(s) still exist. Remove them: npm run dev-accounts -w server -- --remove`);

  if (problems.length) {
    console.error(`\nThe server will not start in production until these are fixed:\n${problems.map((p) => `  • ${p}`).join('\n')}\n`);
    await db.$disconnect();
    process.exit(1);
  }
}
