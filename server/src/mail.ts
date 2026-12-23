import { Resend } from 'resend';
import { PORTAL } from '@kfm/shared';
import { config } from './config.js';

const resend = config.resendApiKey ? new Resend(config.resendApiKey) : null;

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

/** One calm, navy-and-white layout for every email (inline styles: email apps ignore stylesheets). */
function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#F3F6FA;font-family:Arial,Helvetica,sans-serif;color:#0B2239">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:22px;overflow:hidden">
<tr><td style="background:#0B2239;padding:24px 32px;color:#ffffff;font-size:15px;font-weight:bold">KFM Global &middot; Workers' Dashboard</td></tr>
<tr><td style="padding:32px">
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:26px;font-weight:normal;color:#0B2239">${title}</h1>
${body}
</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #E6EBF1;font-size:12px;color:#7A8899">Kingdom Fellowship Ministry Global &middot; You received this because you serve on a church team.</td></tr>
</table></td></tr></table></body></html>`;
}

const p = (text: string) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#334155">${text}</p>`;
const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${href}" style="display:inline-block;background:#0B2239;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:999px">${label}</a></p>`;

async function send(to: string, subject: string, html: string, text: string) {
  if (!resend) {
    // No Resend key yet: show the email in the server window so everything can be tested.
    console.log(`\n──── EMAIL (not sent: RESEND_API_KEY missing) ────\nTo: ${to}\nSubject: ${subject}\n\n${text}\n──────────────────────────────────────────────\n`);
    return;
  }
  const { error } = await resend.emails.send({ from: config.mailFrom, to, subject, html, text });
  if (error) {
    console.error('[mail] could not send to', to, error);
    throw new Error('EMAIL_FAILED');
  }
}

export function sendWelcome(to: { name: string; email: string }, role: string, tempPassword: string) {
  const first = to.name.split(' ')[0];
  const link = `${config.appUrl}${PORTAL.signIn}`;
  return send(
    to.email,
    'Your KFM workers’ dashboard account',
    layout(
      `Welcome, ${esc(first!)}`,
      p(`An account has been created for you on the KFM Global workers’ dashboard, for the <strong>${esc(role)}</strong>.`) +
        `<table role="presentation" style="margin:8px 0 18px;background:#F3F6FA;border-radius:14px;width:100%"><tr><td style="padding:16px 18px;font-size:15px;line-height:1.8">
Email: <strong>${esc(to.email)}</strong><br>Temporary password: <strong style="font-family:Consolas,monospace;font-size:17px">${esc(tempPassword)}</strong></td></tr></table>` +
        button(link, 'Sign in') +
        p(`The first time you sign in, you will choose your own password. This temporary password stops working after ${config.tempPasswordDays} days.`) +
        p(`<strong>Save this link:</strong> ${esc(link)}<br>The sign-in page is not shown on the public website. On your phone, open the link and choose “Add to Home screen” so it is always one tap away.`) +
        p('Please don’t share this email, the link or your password with anyone.'),
    ),
    `Welcome, ${first}.\n\nAn account has been created for you on the KFM Global workers' dashboard (${role}).\n\nEmail: ${to.email}\nTemporary password: ${tempPassword}\n\nSign in: ${link}\n\nThe first time you sign in, you will choose your own password. This temporary password stops working after ${config.tempPasswordDays} days.\n\nSave this link: the sign-in page is not shown on the public website. On your phone, open it and choose "Add to Home screen".`,
  );
}

export function sendResetLink(to: { name: string; email: string }, token: string) {
  const link = `${config.appUrl}${PORTAL.resetPassword}?token=${encodeURIComponent(token)}`;
  return send(
    to.email,
    'Set a new password',
    layout(
      'Set a new password',
      p(`Hello ${esc(to.name.split(' ')[0]!)}, someone (hopefully you) asked to reset the password for the KFM workers’ dashboard.`) +
        button(link, 'Choose a new password') +
        p(`This link works once and expires in ${config.resetLinkMinutes} minutes. If you didn’t ask for this, you can ignore this email: your password stays the same.`),
    ),
    `Set a new password for the KFM workers' dashboard:\n${link}\n\nThis link works once and expires in ${config.resetLinkMinutes} minutes. If you didn't ask for this, ignore this email.`,
  );
}

/** Sent when someone signs in from a phone or computer we haven't seen for this worker. */
export function sendNewDeviceAlert(to: { name: string; email: string }, device: string, when: Date) {
  const time = when.toLocaleString('en-GB', {
    timeZone: 'Africa/Douala',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
  const reset = `${config.appUrl}${PORTAL.forgot}`;
  return send(
    to.email,
    'New sign-in to your KFM account',
    layout(
      'New sign-in to your account',
      p(`Hello ${esc(to.name.split(' ')[0]!)}, your KFM workers’ dashboard account was just opened on a new device.`) +
        `<table role="presentation" style="margin:8px 0 18px;background:#F3F6FA;border-radius:14px;width:100%"><tr><td style="padding:16px 18px;font-size:15px;line-height:1.8">
Device: <strong>${esc(device)}</strong><br>When: <strong>${esc(time)}</strong> (Cameroon time)</td></tr></table>` +
        p('<strong>Was this you?</strong> Then there is nothing to do.') +
        p('<strong>Not you?</strong> Someone may know your password. Choose a new one now (this signs everyone else out), then tell the System Admin.') +
        button(reset, 'Choose a new password'),
    ),
    `Your KFM workers' dashboard account was just opened on a new device.\n\nDevice: ${device}\nWhen: ${time} (Cameroon time)\n\nWas this you? Then there is nothing to do.\nNot you? Choose a new password now (this signs everyone else out), then tell the System Admin: ${reset}`,
  );
}

export function sendPasswordChanged(to: { name: string; email: string }) {
  return send(
    to.email,
    'Your password was changed',
    layout(
      'Your password was changed',
      p(`Hello ${esc(to.name.split(' ')[0]!)}, the password for your KFM workers’ dashboard account was just changed, and other devices were signed out.`) +
        p(`If this wasn’t you, reset your password straight away and tell the System Admin.`) +
        button(`${config.appUrl}${PORTAL.forgot}`, 'Reset my password'),
    ),
    `The password for your KFM workers' dashboard account was just changed. If this wasn't you, reset it now: ${config.appUrl}${PORTAL.forgot} and tell the System Admin.`,
  );
}
