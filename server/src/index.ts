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
import { inboundEmail, mailRoutes } from './mail/routes.js';
import { checkLaunchSafety } from './launch-check.js';
import { serveWebsite } from './website.js';
import { compress } from 'hono/compress';

const app = new Hono();

app.use(
  '*',
  secureHeaders({
    // YouTube's player refuses to play without the site's address, so send the origin only.
    referrerPolicy: 'strict-origin-when-cross-origin',
    // Which outside services the website may load. Anything else (injected scripts) is blocked.
    contentSecurityPolicy: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com', 'https://img.youtube.com', 'https://i.ytimg.com'],
      mediaSrc: ["'self'", 'blob:', 'https:'], // sermon audio may live on any secure podcast host
      connectSrc: ["'self'", 'https://api.cloudinary.com'],
      // Sermon, clip and livestream players: YouTube and Facebook (the church streams on Facebook).
      frameSrc: ['https://www.youtube.com', 'https://www.youtube-nocookie.com', 'https://www.facebook.com', 'https://web.facebook.com', 'https://maps.google.com', 'https://www.google.com'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      ...(isProd ? { upgradeInsecureRequests: [] } : {}),
    },
    permissionsPolicy: { camera: [], microphone: [], geolocation: [], payment: [] },
  }),
);
app.use('*', compress()); // smaller replies on slow mobile data (already-compressed files are skipped)
app.use('/api/*', bodyLimit({ maxSize: 100 * 1024, onError: (c) => c.json({ error: 'That request is too large.' }, 413) }));
// Resend calls this when an email arrives (a server, not a browser, so it comes before the same-site check).
app.post('/api/mail/inbound', inboundEmail);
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
app.route('/api/mail', mailRoutes);
app.route('/api', publicRoutes); // /api/site and the public forms (/api/public/…)

// In production this one server also hands out the website (same address → first-party cookie).
const websiteServed = config.serveWebsite && serveWebsite(app);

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
  if (websiteServed) console.log('The website is served from this address too.');
  if (!config.resendApiKey) console.log('Emails are printed here until RESEND_API_KEY is set.');
  console.log(config.cloudinary.ready ? `Uploads go to Cloudinary (${config.cloudinary.cloudName}).` : 'Uploads are off until CLOUDINARY_URL is set.');
});

for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, async () => {
    await db.$disconnect();
    process.exit(0);
  });
}
