import { Resend } from 'resend';
import { BRAND, CONTACT, PORTAL, SERVICE_TIMES } from '@kfm/shared';
import { config } from './config.js';

const resend = config.resendApiKey ? new Resend(config.resendApiKey) : null;

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

const NAVY = '#0B2239';
const BLUE = '#1069A9';
const MUTED = '#64748B';
const LINE = '#E6EBF1';
const FONT = "'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/**
 * The church logo for emails. It must live at a public address that never changes, so it is kept
 * on Cloudinary (kfm/brand/email-logo); without Cloudinary the website's own icon is used.
 */
const LOGO_URL = config.cloudinary.ready
  ? `https://res.cloudinary.com/${config.cloudinary.cloudName}/image/upload/c_fill,w_112,h_112/kfm/brand/email-logo.png`
  : `${config.appUrl}/icon-180.png`;

const SIGN_OFF_TEXT = `God bless you,\nThe ${BRAND.shortName} Team`;

/** Footer lines, shared by the designed and plain-text versions. */
const FOOTER_TEXT = [
  BRAND.name,
  CONTACT.address,
  `${CONTACT.phone} · ${CONTACT.phoneAlt} · ${CONTACT.email}`,
  SERVICE_TIMES.map((s) => `${s.day} ${s.time}`).join(' · '),
];

/**
 * One professional layout for every email: logo and church name at the top, the message,
 * a sign-off, then the church's details. Inline styles and tables only: email apps (Gmail,
 * Outlook, phone mail) ignore stylesheets.
 */
function layout(title: string, body: string, preview: string) {
  const site = config.appUrl.replace(/^https?:\/\//, '');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#F3F6FA;font-family:${FONT};color:${NAVY}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#F3F6FA">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F6FA"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;border:1px solid ${LINE}">

<tr><td style="padding:26px 32px 22px;border-bottom:3px solid ${BLUE};border-radius:18px 18px 0 0">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td style="vertical-align:middle;padding-right:14px"><img src="${LOGO_URL}" width="56" height="56" alt="${esc(BRAND.shortName)} logo" style="display:block;border:0;border-radius:50%"></td>
    <td style="vertical-align:middle">
      <div style="font-size:16px;font-weight:700;color:${NAVY};line-height:1.3">${esc(BRAND.name)}</div>
      <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};margin-top:3px">Workers&rsquo; Dashboard</div>
    </td>
  </tr></table>
</td></tr>

<tr><td style="padding:32px 32px 8px">
  <h1 style="margin:0 0 18px;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;font-weight:normal;color:${NAVY}">${title}</h1>
  ${body}
  <p style="margin:28px 0 0;font-size:15px;line-height:1.6;color:#334155">God bless you,<br><strong style="color:${NAVY}">The ${esc(BRAND.shortName)} Team</strong></p>
</td></tr>

<tr><td style="padding:24px 32px 28px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${LINE}"><tr><td style="padding-top:20px;font-size:12px;line-height:1.7;color:${MUTED}">
    <strong style="color:${NAVY};font-size:13px">${esc(BRAND.name)}</strong><br>
    ${esc(CONTACT.address)}<br>
    ${esc(CONTACT.phone)} &nbsp;&middot;&nbsp; ${esc(CONTACT.phoneAlt)} &nbsp;&middot;&nbsp; <a href="mailto:${CONTACT.email}" style="color:${BLUE};text-decoration:none">${esc(CONTACT.email)}</a><br>
    ${SERVICE_TIMES.map((s) => `${esc(s.day)} ${esc(s.time)}`).join(' &nbsp;&middot;&nbsp; ')}<br>
    <a href="${config.appUrl}" style="color:${BLUE};text-decoration:none">${esc(site)}</a>
    <div style="margin-top:14px;color:#94A3B8">You received this because you serve on a ${esc(BRAND.shortName)} church team. This message is for you only: please don&rsquo;t forward it.</div>
  </td></tr></table>
</td></tr>

</table></td></tr></table></body></html>`;
}

/** Plain-text version (shown by simple mail apps, and helps the email avoid the spam folder). */
const plain = (text: string) => `${text}\n\n${SIGN_OFF_TEXT}\n\n--\n${FOOTER_TEXT.join('\n')}`;

const p = (text: string) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#334155">${text}</p>`;
const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0"><tr><td style="background:${NAVY};border-radius:999px">
<a href="${href}" style="display:inline-block;padding:14px 30px;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;font-family:${FONT}">${label}</a></td></tr></table>`;
/** Light box for details (login, device…). */
const box = (rows: [string, string][]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 18px;background:#F3F6FA;border-radius:12px"><tr><td style="padding:16px 20px">
${rows.map(([k, v]) => `<div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:${MUTED};margin-top:8px">${k}</div><div style="font-size:16px;color:${NAVY};font-weight:700;margin-top:2px">${v}</div>`).join('')}
</td></tr></table>`;

async function send(to: string, subject: string, html: string, text: string) {
  if (!resend) {
    // No Resend key yet: show the email in the server window so everything can be tested.
    console.log(`\n──── EMAIL (not sent: RESEND_API_KEY missing) ────\nTo: ${to}\nSubject: ${subject}\n\n${text}\n──────────────────────────────────────────────\n`);
    // MAIL_PREVIEW_DIR=some/folder also saves the designed email there, to open in a browser.
    if (process.env.MAIL_PREVIEW_DIR) {
      const { mkdir, writeFile } = await import('node:fs/promises');
      await mkdir(process.env.MAIL_PREVIEW_DIR, { recursive: true });
      const file = `${process.env.MAIL_PREVIEW_DIR}/${subject.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.html`;
      await writeFile(file, html);
      console.log(`(saved to ${file})`);
    }
    return;
  }
  // Replies go to the church office, not to the no-reply sender.
  const { error } = await resend.emails.send({ from: config.mailFrom, to, subject, html, text, replyTo: CONTACT.email });
  if (error) {
    console.error('[mail] could not send to', to, error);
    throw new Error('EMAIL_FAILED');
  }
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

export function sendWelcome(to: { name: string; email: string }, role: string, tempPassword: string) {
  const first = firstName(to.name);
  const link = `${config.appUrl}${PORTAL.signIn}`;
  return send(
    to.email,
    'Your KFM workers’ dashboard account',
    layout(
      `Welcome, ${esc(first)}`,
      p(`An account has been created for you on the ${esc(BRAND.shortName)} workers’ dashboard, for the <strong>${esc(role)}</strong>. Here are your sign-in details:`) +
        box([
          ['Email', esc(to.email)],
          ['Temporary password', `<span style="font-family:Consolas,'Courier New',monospace;font-size:18px;letter-spacing:1px">${esc(tempPassword)}</span>`],
        ]) +
        button(link, 'Sign in to the dashboard') +
        p(`The first time you sign in, you will choose your own password. This temporary password stops working after ${config.tempPasswordDays} days.`) +
        p(`<strong>Keep this link:</strong> <a href="${link}" style="color:${BLUE}">${esc(link)}</a><br>The sign-in page is not shown on the public website. On your phone, open the link and choose “Add to Home screen” so it is always one tap away.`) +
        p('Please don’t share this email, the link or your password with anyone.'),
      `Your sign-in details for the ${BRAND.shortName} workers’ dashboard.`,
    ),
    plain(
      `Welcome, ${first}.\n\nAn account has been created for you on the ${BRAND.shortName} workers' dashboard (${role}).\n\nEmail: ${to.email}\nTemporary password: ${tempPassword}\n\nSign in: ${link}\n\nThe first time you sign in, you will choose your own password. This temporary password stops working after ${config.tempPasswordDays} days.\n\nKeep this link: the sign-in page is not shown on the public website. On your phone, open it and choose "Add to Home screen".\n\nPlease don't share this email, the link or your password with anyone.`,
    ),
  );
}

export function sendResetLink(to: { name: string; email: string }, token: string) {
  const link = `${config.appUrl}${PORTAL.resetPassword}?token=${encodeURIComponent(token)}`;
  return send(
    to.email,
    'Set a new password',
    layout(
      'Set a new password',
      p(`Hello ${esc(firstName(to.name))}, someone (hopefully you) asked to reset the password for your ${esc(BRAND.shortName)} workers’ dashboard account.`) +
        button(link, 'Choose a new password') +
        p(`This link works once and expires in ${config.resetLinkMinutes} minutes. If you didn’t ask for this, you can ignore this email: your password stays the same.`),
      `Your link to choose a new password (valid ${config.resetLinkMinutes} minutes).`,
    ),
    plain(
      `Hello ${firstName(to.name)},\n\nSet a new password for your ${BRAND.shortName} workers' dashboard account:\n${link}\n\nThis link works once and expires in ${config.resetLinkMinutes} minutes. If you didn't ask for this, ignore this email: your password stays the same.`,
    ),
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
      p(`Hello ${esc(firstName(to.name))}, your ${esc(BRAND.shortName)} workers’ dashboard account was just opened on a new device.`) +
        box([
          ['Device', esc(device)],
          ['When', `${esc(time)} <span style="font-weight:400;color:${MUTED};font-size:14px">(Cameroon time)</span>`],
        ]) +
        p('<strong>Was this you?</strong> Then there is nothing to do.') +
        p('<strong>Not you?</strong> Someone may know your password. Choose a new one now (this signs everyone else out), then tell the System Admin.') +
        button(reset, 'Choose a new password'),
      `Your account was opened on ${device}.`,
    ),
    plain(
      `Hello ${firstName(to.name)},\n\nYour ${BRAND.shortName} workers' dashboard account was just opened on a new device.\n\nDevice: ${device}\nWhen: ${time} (Cameroon time)\n\nWas this you? Then there is nothing to do.\nNot you? Choose a new password now (this signs everyone else out), then tell the System Admin: ${reset}`,
    ),
  );
}

/** To each System Admin: a worker applied for another position from their account page. */
export function sendPositionRequest(to: { name: string; email: string }, worker: { name: string; role: string }, wanted: string, note: string) {
  const link = `${config.appUrl}/dashboard/workers`;
  return send(
    to.email,
    `${worker.name} applied to join the ${wanted}`,
    layout(
      'A position request',
      p(`Hello ${esc(firstName(to.name))}, <strong>${esc(worker.name)}</strong> (${esc(worker.role)}) asked to also serve as <strong>${esc(wanted)}</strong>.`) +
        (note ? box([['Their note', esc(note)]]) : '') +
        p('Accept or decline it on the Worker Accounts page. Nothing changes until you do.') +
        button(link, 'Open Worker Accounts'),
      `${worker.name} asked to also serve as ${wanted}.`,
    ),
    plain(
      `Hello ${firstName(to.name)},\n\n${worker.name} (${worker.role}) asked to also serve as ${wanted}.${note ? `\n\nTheir note: ${note}` : ''}\n\nAccept or decline it on the Worker Accounts page: ${link}`,
    ),
  );
}

/** To the worker: the System Admin answered their request for another position. */
export function sendPositionAnswer(to: { name: string; email: string }, wanted: string, accepted: boolean) {
  const link = `${config.appUrl}/dashboard`;
  const line = accepted
    ? `You can now also work as <strong>${esc(wanted)}</strong>. The new pages are in your dashboard menu.`
    : `Your request to also serve as <strong>${esc(wanted)}</strong> was not accepted for now. Speak to the System Admin if you have questions.`;
  return send(
    to.email,
    accepted ? `You have joined the ${wanted}` : 'About your position request',
    layout(
      accepted ? 'Request accepted' : 'About your request',
      p(`Hello ${esc(firstName(to.name))}. ${line}`) + (accepted ? button(link, 'Open the dashboard') : ''),
      accepted ? `You can now also work as ${wanted}.` : `Your request to serve as ${wanted}.`,
    ),
    plain(`Hello ${firstName(to.name)}.\n\n${line.replace(/<[^>]+>/g, '')}${accepted ? `\n\n${link}` : ''}`),
  );
}

export function sendPasswordChanged(to: { name: string; email: string }) {
  const reset = `${config.appUrl}${PORTAL.forgot}`;
  return send(
    to.email,
    'Your password was changed',
    layout(
      'Your password was changed',
      p(`Hello ${esc(firstName(to.name))}, the password for your ${esc(BRAND.shortName)} workers’ dashboard account was just changed, and your other devices were signed out.`) +
        p('If this was you, there is nothing to do.') +
        p('If this wasn’t you, reset your password straight away and tell the System Admin.') +
        button(reset, 'Reset my password'),
      'The password for your dashboard account was just changed.',
    ),
    plain(
      `Hello ${firstName(to.name)},\n\nThe password for your ${BRAND.shortName} workers' dashboard account was just changed, and your other devices were signed out.\n\nIf this wasn't you, reset it now and tell the System Admin: ${reset}`,
    ),
  );
}
