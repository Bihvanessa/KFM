import { createHmac, timingSafeEqual } from 'node:crypto';
import { Resend } from 'resend';
import { BRAND, MAILBOXES, MAIL_DOMAIN } from '@kfm/shared';
import type { MailMessage } from '@prisma/client';
import { config } from '../config.js';
import { db } from '../db.js';

/**
 * The church Mailbox. Resend receives every email sent to an address on the church domain
 * (contact@, info@…) and tells us through a webhook. We read the full email back from Resend,
 * keep it for the dashboard, forward a copy to the Gmail addresses in the settings, and send
 * workers' replies from the church address so the conversation stays in one place.
 */

const API = 'https://api.resend.com';
const resend = config.resendApiKey ? new Resend(config.resendApiKey) : null;

/** What Resend returns for a received email (GET /emails/receiving/:id). */
interface Received {
  id: string;
  from: string;
  to: string[] | null;
  cc: string[] | null;
  reply_to: string[] | null;
  received_for?: string[] | null;
  subject: string | null;
  html: string | null;
  text: string | null;
  headers: Record<string, string> | null;
  message_id: string | null;
  attachments: { id: string; filename: string; content_type: string; size?: number }[] | null;
  created_at: string;
}

async function resendGet<T>(path: string): Promise<T | null> {
  if (!config.resendApiKey) return null;
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${config.resendApiKey}` } });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

export const getReceived = (id: string) => resendGet<Received>(`/emails/receiving/${encodeURIComponent(id)}`);

export async function attachmentLinks(resendId: string) {
  const list = await resendGet<{ data: { id: string; filename: string; size: number; content_type: string; download_url: string }[] }>(
    `/emails/receiving/${encodeURIComponent(resendId)}/attachments?limit=100`,
  );
  return list?.data ?? [];
}

/* ── Webhook signature (Svix scheme). Optional: authenticity is also proven by reading the email back from Resend. ── */
export function signatureOk(raw: string, id?: string, timestamp?: string, signature?: string): boolean {
  if (!config.resendWebhookSecret) return true;
  if (!id || !timestamp || !signature) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const key = Buffer.from(config.resendWebhookSecret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${raw}`).digest();
  return signature.split(' ').some((part) => {
    const [version, sig] = part.split(',');
    if (version !== 'v1' || !sig) return false;
    const given = Buffer.from(sig, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

/* ── Small text helpers ── */
const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

/** Readable plain text from an HTML email (scripts and styles dropped, line breaks kept). */
export function htmlToText(html: string): string {
  return html
    .replace(/<(head|style|script)[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h[1-6]|blockquote)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** "Jane Doe" <jane@x.com> → { name, email } */
export function parseAddress(value: string): { name: string; email: string } {
  const m = /^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/.exec(value);
  if (m) return { name: m[1]!.trim(), email: m[2]!.trim().toLowerCase() };
  return { name: '', email: value.trim().toLowerCase() };
}

/** Which church address an email was sent to: "contact", "info", or another name on the domain. */
function mailboxOf(addresses: string[]): string {
  const ours = addresses.map((a) => parseAddress(a).email).filter((a) => a.endsWith(`@${MAIL_DOMAIN}`));
  const known = MAILBOXES.find((b) => ours.includes(b.address));
  if (known) return known.key;
  return ours[0]?.split('@')[0] ?? 'contact';
}

export const churchAddress = (mailbox: string) => `${mailbox}@${MAIL_DOMAIN}`;
const normSubject = (s: string) => s.replace(/^\s*((re|fwd?|tr)\s*:\s*)+/i, '').trim().toLowerCase();
const messageIds = (value?: string | null) => (value ?? '').match(/<[^>]+>/g) ?? [];

/** Finds the conversation a received email belongs to (a reply to one of ours, or to an earlier email). */
async function findThread(headers: Record<string, string>, fromEmail: string, subject: string): Promise<string | null> {
  const lower = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
  const ids = [...messageIds(lower['in-reply-to']), ...messageIds(lower['references'])];
  if (ids.length) {
    const hit = await db.mailMessage.findFirst({ where: { messageId: { in: ids } }, orderBy: { createdAt: 'desc' } });
    if (hit) return hit.threadId;
  }
  // Replies to our replies: same person, same subject, in the last 60 days
  if (/^\s*(re|aw|r)\s*:/i.test(subject)) {
    const since = new Date(Date.now() - 60 * 86_400_000);
    const recent = await db.mailMessage.findMany({ where: { fromEmail, direction: 'in', createdAt: { gte: since } }, orderBy: { createdAt: 'desc' }, take: 20 });
    const same = recent.find((m) => normSubject(m.subject) === normSubject(subject));
    if (same) return same.threadId;
  }
  return null;
}

/** Saves a received email (once, even if Resend delivers the webhook twice). Returns null if already saved. */
export async function saveReceived(r: Received): Promise<MailMessage | null> {
  const existing = await db.mailMessage.findFirst({ where: { resendId: r.id } });
  if (existing) return null;

  const fromHeader = r.headers?.from ?? r.headers?.From ?? r.from;
  const sender = parseAddress(fromHeader);
  const replyTo = r.reply_to?.[0] ? parseAddress(r.reply_to[0]).email : sender.email;
  const subject = (r.subject ?? '').slice(0, 300);
  const text = (r.text?.trim() || htmlToText(r.html ?? '')).slice(0, 100_000);
  const threadId = await findThread(r.headers ?? {}, replyTo, subject);

  const msg = await db.mailMessage.create({
    data: {
      direction: 'in',
      resendId: r.id,
      messageId: r.message_id ?? null,
      threadId: threadId ?? 'pending',
      mailbox: mailboxOf([...(r.to ?? []), ...(r.cc ?? []), ...(r.received_for ?? [])]),
      fromEmail: replyTo,
      fromName: sender.name,
      to: r.to ?? [],
      cc: r.cc ?? [],
      subject,
      text,
      attachments: (r.attachments ?? []).map((a) => ({ id: a.id, filename: a.filename, contentType: a.content_type, size: a.size ?? null })),
      // The conversation's first email carries its status; a follow-up re-opens that one instead
      status: threadId ? 'read' : 'new',
      forwardedTo: [],
    },
  });
  if (!threadId) return db.mailMessage.update({ where: { id: msg.id }, data: { threadId: msg.id } });
  // A new email in an existing conversation: show the conversation as unread again
  await db.mailMessage.updateMany({ where: { id: threadId }, data: { status: 'new' } });
  return msg;
}

export async function forwardTo(): Promise<string[]> {
  const s = await db.mailSettings.findUnique({ where: { key: 'main' } });
  return s?.forwardTo ?? [];
}

/** Sends a copy of a received email to the Gmail addresses in the settings. Errors are logged, never thrown. */
export async function forwardCopy(msg: MailMessage, r: Received) {
  try {
    const to = (await forwardTo()).filter((a) => a !== msg.fromEmail);
    if (!to.length || !resend) return;

    // Attach the files too (up to 15 MB in all); bigger ones stay in the dashboard
    const files: { filename: string; content: Buffer }[] = [];
    let total = 0;
    if (r.attachments?.length) {
      for (const a of await attachmentLinks(r.id)) {
        if (total + a.size > 15 * 1024 * 1024) continue;
        const res = await fetch(a.download_url);
        if (!res.ok) continue;
        const buf = Buffer.from(await res.arrayBuffer());
        total += buf.length;
        files.push({ filename: a.filename, content: buf });
      }
    }

    const address = churchAddress(msg.mailbox);
    const who = msg.fromName ? `${msg.fromName} <${msg.fromEmail}>` : msg.fromEmail;
    const dash = `${config.appUrl}/dashboard/mailbox?open=${msg.threadId}`;
    const note = `New email to ${address} from ${who}. To answer from ${address} (and keep it in the church Mailbox), reply in the dashboard: ${dash}. Replying here answers from your own Gmail.`;
    const banner = `<div style="font-family:Segoe UI,Roboto,Arial,sans-serif;font-size:13px;line-height:1.5;color:#334155;background:#F3F6FA;border-radius:10px;padding:12px 16px;margin:0 0 18px">
<strong style="color:#0B2239">New email to ${esc(address)}</strong> from ${esc(who)}<br>
<a href="${dash}" style="color:#1069A9">Reply in the church Mailbox</a> to answer from ${esc(address)}. Replying here answers from your own Gmail.</div>`;
    const body = r.html?.trim() ? r.html : `<pre style="white-space:pre-wrap;font-family:inherit">${esc(msg.text)}</pre>`;

    const { error } = await resend.emails.send({
      from: `${BRAND.shortName} Mailbox <noreply@${MAIL_DOMAIN}>`,
      to,
      replyTo: msg.fromEmail,
      subject: `[${address}] ${msg.subject || '(no subject)'}`,
      html: banner + body,
      text: `${note}\n\n────────\n${msg.text}`,
      attachments: files.length ? files : undefined,
    });
    if (error) throw new Error(error.message);
    await db.mailMessage.update({ where: { id: msg.id }, data: { forwardedTo: to } });
  } catch (err) {
    console.error('[mailbox] could not forward a copy', err);
  }
}

/** Sends a worker's reply from the church address, threaded with the conversation. */
export async function sendReply(threadId: string, text: string, worker: string) {
  const thread = await db.mailMessage.findMany({ where: { threadId }, orderBy: { createdAt: 'asc' } });
  const root = thread[0];
  const lastIn = [...thread].reverse().find((m) => m.direction === 'in');
  if (!root || !lastIn) throw new Error('NOT_FOUND');
  if (!resend) throw new Error('EMAIL_OFF');

  const from = churchAddress(root.mailbox);
  const subject = /^\s*re\s*:/i.test(root.subject) ? root.subject : `Re: ${root.subject || 'your email'}`;
  const refs = thread.map((m) => m.messageId).filter((x): x is string => !!x);
  const when = lastIn.createdAt.toLocaleString('en-GB', { timeZone: 'Africa/Douala', dateStyle: 'medium', timeStyle: 'short' });
  const quoted = lastIn.text.split('\n').map((l) => `> ${l}`).join('\n');
  const sign = `\n\n${worker}\n${BRAND.name}\n${from}`;

  const html = `<div style="font-family:Segoe UI,Roboto,Arial,sans-serif;font-size:15px;line-height:1.6;color:#0B2239">
${esc(text).replace(/\n/g, '<br>')}
<p style="margin:18px 0 0;color:#334155">${esc(worker)}<br><strong>${esc(BRAND.name)}</strong><br><a href="mailto:${from}" style="color:#1069A9">${from}</a></p>
<p style="margin:22px 0 6px;font-size:13px;color:#64748B">On ${esc(when)}, ${esc(lastIn.fromName || lastIn.fromEmail)} wrote:</p>
<blockquote style="margin:0;padding-left:12px;border-left:3px solid #E6EBF1;color:#64748B;font-size:14px">${esc(lastIn.text).replace(/\n/g, '<br>')}</blockquote></div>`;

  const { data, error } = await resend.emails.send({
    from: `${BRAND.shortName} <${from}>`,
    to: lastIn.fromEmail,
    subject,
    text: `${text}${sign}\n\nOn ${when}, ${lastIn.fromName || lastIn.fromEmail} wrote:\n${quoted}`,
    html,
    headers: {
      ...(lastIn.messageId ? { 'In-Reply-To': lastIn.messageId } : {}),
      ...(refs.length ? { References: refs.join(' ') } : {}),
    },
  });
  if (error) {
    console.error('[mailbox] reply failed', error);
    throw new Error('EMAIL_FAILED');
  }

  await db.mailMessage.create({
    data: {
      direction: 'out',
      resendId: data?.id ?? null,
      threadId,
      mailbox: root.mailbox,
      fromEmail: from,
      fromName: worker,
      to: [lastIn.fromEmail],
      cc: [],
      subject,
      text,
      status: 'sent',
      handledBy: worker,
      forwardedTo: [],
    },
  });
  await db.mailMessage.update({ where: { id: root.id }, data: { status: 'replied', handledBy: worker } });
  return lastIn.fromEmail;
}
