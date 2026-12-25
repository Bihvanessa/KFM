import { Hono } from 'hono';
import { z } from 'zod';
import { db } from '../db.js';
import { audit, clientIp, fail, limiter } from '../http.js';
import { requirePermission, type AuthVars } from '../auth/guard.js';
import { hasPermission } from '../roles.js';
import { attachmentLinks, forwardCopy, getReceived, saveReceived, sendReply, signatureOk } from './mailbox.js';

/* ── Resend webhook: a new email arrived at an address on the church domain ── */

const inboundLimit = limiter(120, 60_000);

export async function inboundEmail(c: import('hono').Context) {
  if (inboundLimit.hit(clientIp(c))) return c.json({ ok: false }, 429);
  const raw = await c.req.text();
  if (!signatureOk(raw, c.req.header('svix-id'), c.req.header('svix-timestamp'), c.req.header('svix-signature'))) return c.json({ ok: false }, 401);

  let event: { type?: string; data?: { email_id?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return c.json({ ok: false }, 400);
  }
  if (event.type !== 'email.received') return c.json({ ok: true, ignored: true });
  const id = event.data?.email_id;
  if (!id || !/^[\w-]{8,100}$/.test(id)) return c.json({ ok: false }, 400);

  // Read the email back from Resend with our own key: a made-up request can't invent an email that exists there.
  const received = await getReceived(id);
  if (!received) return c.json({ ok: false }, 404);

  const msg = await saveReceived(received);
  if (msg) void forwardCopy(msg, received); // the copy to Gmail is sent in the background
  return c.json({ ok: true });
}

/* ── Dashboard: Secretariat and System Admin ── */

export const mailRoutes = new Hono<AuthVars>();
mailRoutes.use('*', requirePermission('mail.manage'));

const attachments = (v: unknown) => (Array.isArray(v) ? v : []) as { id: string; filename: string; contentType: string; size?: number }[];
const view = (m: Awaited<ReturnType<typeof db.mailMessage.findFirst>> & {}) => ({
  id: m.id,
  direction: m.direction,
  threadId: m.threadId,
  mailbox: m.mailbox,
  fromEmail: m.fromEmail,
  fromName: m.fromName,
  to: m.to,
  cc: m.cc,
  subject: m.subject,
  text: m.text,
  attachments: attachments(m.attachments),
  status: m.status,
  handledBy: m.handledBy,
  forwardedTo: m.forwardedTo,
  createdAt: m.createdAt.toISOString(),
});

/** Conversations, newest activity first. */
mailRoutes.get('/', async (c) => {
  const rows = await db.mailMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 1000 });
  const byThread = new Map<string, typeof rows>();
  for (const r of rows) byThread.set(r.threadId, [...(byThread.get(r.threadId) ?? []), r]);
  const threads = [...byThread.values()]
    .map((list) => {
      const root = list.find((m) => m.id === m.threadId) ?? list[list.length - 1]!;
      const latest = list[0]!;
      const { text, ...rest } = view(root);
      return {
        ...rest,
        preview: (latest.direction === 'out' ? `You: ${latest.text}` : latest.text).replace(/\s+/g, ' ').slice(0, 160),
        replies: list.length - 1,
        lastAt: latest.createdAt.toISOString(),
      };
    })
    .filter((t) => t.direction === 'in')
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));
  return c.json({ threads });
});

const settingsBody = z.object({ forwardTo: z.array(z.string().trim().toLowerCase().email().max(200)).max(3) });

mailRoutes.get('/settings', async (c) => {
  const s = await db.mailSettings.findUnique({ where: { key: 'main' } });
  return c.json({ forwardTo: s?.forwardTo ?? [], updatedBy: s?.updatedBy ?? null, updatedAt: s?.updatedAt ?? null });
});

/** Where copies go: only the System Admin changes it. */
mailRoutes.put('/settings', async (c) => {
  const user = c.get('user');
  if (!hasPermission(user.role, 'workers.manage')) return fail(c, 403, 'Only the System Admin can change where copies are sent.');
  const body = settingsBody.safeParse(await c.req.json().catch(() => null));
  if (!body.success) return fail(c, 400, 'Check the email addresses.');
  const forwardTo = [...new Set(body.data.forwardTo)];
  await db.mailSettings.upsert({ where: { key: 'main' }, update: { forwardTo, updatedBy: user.name }, create: { key: 'main', forwardTo, updatedBy: user.name } });
  audit(user, 'Changed mailbox forwarding', 'Mailbox', `${forwardTo.length} address(es)`);
  return c.json({ forwardTo });
});

/** One conversation, oldest first. Opening it marks it as read. */
mailRoutes.get('/:threadId', async (c) => {
  const threadId = c.req.param('threadId');
  if (!/^[a-f0-9]{24}$/.test(threadId)) return fail(c, 404, 'Email not found.');
  const list = await db.mailMessage.findMany({ where: { threadId }, orderBy: { createdAt: 'asc' } });
  if (!list.length) return fail(c, 404, 'Email not found.');
  const root = list[0]!;
  if (root.status === 'new') await db.mailMessage.update({ where: { id: root.id }, data: { status: 'read' } });
  return c.json({ messages: list.map(view).map((m, i) => (i === 0 && m.status === 'new' ? { ...m, status: 'read' } : m)) });
});

mailRoutes.patch('/:threadId', async (c) => {
  const threadId = c.req.param('threadId');
  const body = z.object({ status: z.enum(['new', 'read', 'replied', 'archived']) }).safeParse(await c.req.json().catch(() => null));
  if (!body.success || !/^[a-f0-9]{24}$/.test(threadId)) return fail(c, 400, 'Bad request.');
  const user = c.get('user');
  const res = await db.mailMessage.updateMany({ where: { id: threadId }, data: { status: body.data.status, handledBy: user.name } });
  if (!res.count) return fail(c, 404, 'Email not found.');
  if (body.data.status === 'archived') audit(user, 'Archived email', 'Mailbox', '');
  return c.json({ ok: true });
});

mailRoutes.post('/:threadId/reply', async (c) => {
  const threadId = c.req.param('threadId');
  const body = z.object({ text: z.string().trim().min(1, 'Write your reply first.').max(20_000) }).safeParse(await c.req.json().catch(() => null));
  if (!body.success) return fail(c, 400, body.error.issues[0]?.message ?? 'Write your reply first.');
  if (!/^[a-f0-9]{24}$/.test(threadId)) return fail(c, 404, 'Email not found.');
  const user = c.get('user');
  try {
    const to = await sendReply(threadId, body.data.text, user.name);
    audit(user, 'Replied to email', 'Mailbox', `to ${to}`);
    return c.json({ ok: true });
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'NOT_FOUND') return fail(c, 404, 'Email not found.');
    if (code === 'EMAIL_OFF') return fail(c, 409, 'Sending email is not set up on the server.');
    return fail(c, 409, 'The reply could not be sent. Please try again in a moment.');
  }
});

mailRoutes.delete('/:threadId', async (c) => {
  const threadId = c.req.param('threadId');
  if (!/^[a-f0-9]{24}$/.test(threadId)) return fail(c, 404, 'Email not found.');
  const { count } = await db.mailMessage.deleteMany({ where: { threadId } });
  if (!count) return fail(c, 404, 'Email not found.');
  audit(c.get('user'), 'Deleted email', 'Mailbox', `${count} message(s)`);
  return c.json({ ok: true });
});

/** Opens a file attached to a received email (a short-lived download link from Resend). */
mailRoutes.get('/:messageId/files/:fileId', async (c) => {
  const { messageId, fileId } = c.req.param();
  if (!/^[a-f0-9]{24}$/.test(messageId)) return fail(c, 404, 'File not found.');
  const msg = await db.mailMessage.findUnique({ where: { id: messageId } });
  if (!msg?.resendId || msg.direction !== 'in') return fail(c, 404, 'File not found.');
  const file = (await attachmentLinks(msg.resendId)).find((a) => a.id === fileId);
  if (!file) return fail(c, 404, 'File not found. It may have expired at Resend.');
  return c.redirect(file.download_url, 302);
});
