import type { Context } from 'hono';
import { z } from 'zod';
import { fail } from '../http.js';
import { isOurFile } from '../uploads/cloudinary.js';

/** The church runs on West Africa Time (UTC+1, no daylight saving). */
const WAT_MS = 3_600_000;

/** "YYYY-MM-DD HH:mm" in WAT: the format the pages show and sort by. */
export const stamp = (d: Date) => new Date(d.getTime() + WAT_MS).toISOString().slice(0, 16).replace('T', ' ');

/** Today's date in WAT, "YYYY-MM-DD". */
export const todayWat = () => new Date(Date.now() + WAT_MS).toISOString().slice(0, 10);

/* ───────── Field rules (same limits the forms use) ───────── */

export const text = (max: number) => z.string().trim().max(max);
export const required = (max: number) => z.string().trim().min(1).max(max);
export const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a full date.');
export const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time like 18:30.');
/** An address on this website ("/events/…") or a secure web address. */
export const link = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === '' || /^https:\/\//i.test(v) || /^\/(?!\/)/.test(v), 'Use a page on this site (starting with /) or a link starting with https://');
/**
 * Pictures and videos: the church's own files (/assets/…), uploads in the church's Cloudinary account,
 * or a YouTube thumbnail. Nothing else, so no record can show a picture from an unknown site.
 */
export const image = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (v) => v === '' || /^\/assets\/[\w./-]+$/.test(v) || isOurFile(v) || /^https:\/\/(img\.youtube\.com|i\.ytimg\.com)\/vi\//.test(v),
    'That picture could not be used. Upload it again or pick a church photo.',
  );
export const email = z.string().trim().toLowerCase().email().max(200);
export const phone = z.string().trim().max(40);

/** A photo picked from the computer that has not been uploaded anywhere yet (only this browser can see it). */
const hasLocalFile = (v: unknown): boolean =>
  typeof v === 'string'
    ? /^(blob|data):/i.test(v)
    : Array.isArray(v)
      ? v.some(hasLocalFile)
      : !!v && typeof v === 'object' && Object.values(v).some(hasLocalFile);

export const NO_UPLOADS_YET = 'That photo was not uploaded. Choose it again and wait until it finishes uploading.';

/** Reads and checks the JSON body. Sends the error itself and returns null when it doesn't fit. */
export async function readBody<S extends z.ZodType>(c: Context, schema: S): Promise<z.infer<S> | Response> {
  const raw = await c.req.json().catch(() => null);
  if (hasLocalFile(raw)) return fail(c, 400, NO_UPLOADS_YET, { code: 'UPLOAD_NOT_READY' });
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const where = first?.path.length ? ` (${first.path.join('.')})` : '';
    return fail(c, 400, `Please check the form${where}: ${first?.message ?? 'something is missing.'}`);
  }
  return parsed.data;
}

export const isResponse = (v: unknown): v is Response => v instanceof Response;

/** Mongo ids are 24 hex characters; anything else can't be a record. */
export const validId = (id: string) => /^[a-f0-9]{24}$/i.test(id);

/** Drops the bookkeeping columns the pages never use. */
export function clean<T extends Record<string, unknown>>(row: T) {
  const { createdById: _a, createdAt: _b, updatedAt: _c, uploadedById: _d, key: _e, ...rest } = row as Record<string, unknown>;
  return rest;
}
