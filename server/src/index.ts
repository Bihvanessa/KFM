import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { secureHeaders } from 'hono/secure-headers';
import { config, isProd } from './config.js';
import { db } from './db.js';
import { sameOriginOnly } from './http.js';
import { authRoutes } from './auth/routes.js';
import { purgeExpired } from './auth/session.js';
import { workerRoutes } from './workers/routes.js';
import { logRoutes } from './logs/routes.js';
import { publicRoutes } from './content/public.js';
import { manageRoutes } from './content/manage.js';
import { uploadRoutes } from './uploads/routes.js';
import { checkLaunchSafety } from './launch-check.js';

const app = new Hono();

app.use('*', secureHeaders()); // no framing, no MIME sniffing, strict referrer, HSTS
app.use('/api/*', bodyLimit({ maxSize: 100 * 1024, onError: (c) => c.json({ error: 'That request is too large.' }, 413) }));
app.use('/api/*', sameOriginOnly);
app.use('/api/*', async (c, next) => {
  await next();
  c.header('Cache-Control', 'no-store'); // never cache personal data
});

app.get('/api/health', (c) => c.json({ ok: true }));
app.route('/api/auth', authRoutes);
app.route('/api/workers', workerRoutes);
app.route('/api/logs', logRoutes);
app.route('/api/content', manageRoutes);
app.route('/api/uploads', uploadRoutes);
app.route('/api', publicRoutes); // /api/site and the public forms (/api/public/…)

app.notFound((c) => c.json({ error: 'Not found.' }, 404));
app.onError((err, c) => {
  console.error('[server error]', err);
  return c.json({ error: 'Something went wrong on our side. Please try again.' }, 500);
});

await checkLaunchSafety();

purgeExpired().catch(() => {});
setInterval(() => purgeExpired().catch(() => {}), 6 * 3_600_000).unref();

serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`KFM API running on http://localhost:${info.port} (${isProd ? 'production' : 'development'})`);
  if (!config.resendApiKey) console.log('Emails are printed here until RESEND_API_KEY is set.');
  console.log(config.cloudinary.ready ? `Uploads go to Cloudinary (${config.cloudinary.cloudName}).` : 'Uploads are off until CLOUDINARY_URL is set.');
});

for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, async () => {
    await db.$disconnect();
    process.exit(0);
  });
}
