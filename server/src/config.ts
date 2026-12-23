/** Server settings, read once from the environment (server/.env). */
const env = process.env;

export const isProd = env.NODE_ENV === 'production';

export const config = {
  port: Number(env.PORT ?? 4000),
  /** Public address of the website, used in email links. */
  appUrl: (env.APP_URL ?? 'http://localhost:5173').replace(/\/$/, ''),
  /** Pages allowed to call the API (checked on every change request). */
  allowedOrigins: (env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5180,http://127.0.0.1:5180')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean),
  /** Set to 1 when running behind Render/Vercel so the real visitor IP is used. */
  trustProxy: env.TRUST_PROXY === '1',
  resendApiKey: env.RESEND_API_KEY ?? '',
  mailFrom: env.MAIL_FROM ?? 'KFM Global <onboarding@resend.dev>',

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
