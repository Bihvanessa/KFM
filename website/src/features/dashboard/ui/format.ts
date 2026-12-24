import type { PublishStatus } from '@kfm/shared';
import type { PillTone } from './kit';

/** Label + calm colour for sermon and event status (older 'pending' items count as drafts). */
export const PUBLISH_STATUS: Record<PublishStatus | 'cancelled', { label: string; tone: PillTone }> = {
  published: { label: 'Published', tone: 'green' },
  cancelled: { label: 'Cancelled', tone: 'rose' },
  pending: { label: 'Draft', tone: 'neutral' },
  draft: { label: 'Draft', tone: 'neutral' },
};

/** "23 Dec 2026" (accepts YYYY-MM-DD or "YYYY-MM-DD HH:mm"). */
export const fmtDate = (d: string | undefined | null) => {
  if (!d) return '';
  const date = new Date(d.replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? d : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** "Just now", "5 minutes ago", "Yesterday", "3 days ago", or the date. */
export const timeAgo = (d: string) => {
  const date = new Date(d.replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) return d;
  const mins = Math.round((Date.now() - date.getTime()) / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return fmtDate(d);
};

export const todayIso = () => new Date().toISOString().slice(0, 10);

/** "8:00 PM" ⇄ "20:00" for <input type="time">. */
export const to24h = (t: string | undefined) => {
  const m = (t ?? '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return '';
  let h = Number(m[1]);
  const ap = m[3]?.toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${m[2]}`;
};
export const to12h = (t: string) => {
  const m = t.match(/^(\d{2}):(\d{2})$/);
  if (!m) return t;
  const h = Number(m[1]);
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
};

/**
 * Spreadsheet file that opens correctly in Excel (UTF-8 with BOM).
 * Text typed by the public that starts with = + - @ is prefixed with ' so Excel shows it
 * as text instead of running it as a formula.
 */
export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const cell = (v: string | number) => {
    let s = String(v ?? '');
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = rows.map((r) => r.map(cell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
