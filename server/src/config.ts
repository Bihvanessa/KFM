/** Server settings, read once from the environment (server/.env). */
const env = process.env;

export const isProd = env.NODE_ENV === 'production';

/** CLOUDINARY_URL looks like cloudinary://API_KEY:API_SECRET@CLOUD_NAME */
function cloudinarySettings() {
  const fromUrl = /^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/.exec((env.CLOUDINARY_URL ?? '').trim());
  const cloudName = (fromUrl?.[3] ?? env.CLOUDINARY_CLOUD_NAME ?? '').trim();
  const apiKey = (fromUrl?.[1] ?? env.CLOUDINARY_API_KEY ?? '').trim();
  const apiSecret = (fromUrl?.[2] ?? env.CLOUDINARY_API_SECRET ?? '').trim();
  return { cloudName, apiKey, apiSecret, ready: !!(cloudName && apiKey && apiSecret) };
}

const appUrl = (env.APP_URL ?? 'http://localhost:5173').trim().replace(/\/$/, '');
const DEV_ORIGINS = 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5180,http://127.0.0.1:5180';

export const config = {
  port: Number(env.PORT ?? 4000),
  /** Public address of the website, used in email links. */
  appUrl,
  /** Pages allowed to call the API (checked on every change request). In production APP_URL is always one. */
  allowedOrigins: [
    ...new Set(
      [isProd ? appUrl : '', ...(env.ALLOWED_ORIGINS || (isProd ? '' : DEV_ORIGINS)).split(',')]
        .map((o) => o.trim().replace(/\/$/, ''))
        .filter(Boolean),
    ),
  ],
  /** Hand out the built website from this server too (always in production; SERVE_WEBSITE=1 to try it locally). */
  serveWebsite: isProd || env.SERVE_WEBSITE === '1',
  /** Set to 1 when running behind Render/Vercel so the real visitor IP is used. */
  trustProxy: env.TRUST_PROXY === '1',
  resendApiKey: env.RESEND_API_KEY ?? '',
  /** Photo and video storage. Paste CLOUDINARY_URL from the Cloudinary dashboard (or the three parts). */
  cloudinary: cloudinarySettings(),
  mailFrom: env.MAIL_FROM ?? 'KFM Global <onboarding@resend.dev>',
  /** Optional: Resend webhook signing secret (whsec_…). Received emails are always re-read from Resend, so this is an extra check. */
  resendWebhookSecret: (env.RESEND_WEBHOOK_SECRET ?? '').trim(),

  session: {
    cookie: isProd ? '__Host-kfm_session' : 'kfm_session',
    /** Signed in on your own phone for about a week… */
    days: 7,
    /** …but System Admin sessions end sooner (they can change everyone's access). */
    adminHours: 12,
  },
  login: {
    maxFailures: 5,
    lockMinutes: 15,
  },
  tempPasswordDays: 7,
  resetLinkMinutes: 60,
};
