/** Calendar helpers for events. Times are local to Cameroon (WAT, UTC+1, no daylight saving). */

const WAT_OFFSET_HOURS = 1;

interface CalendarEvent {
  title: string;
  description?: string;
  location?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm (WAT)
  endTime?: string; // HH:mm (WAT)
}

const toUtcStamp = (date: string, time: string) => {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d, hh - WAT_OFFSET_HOURS, mm));
  return utc.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
};

const endOrDefault = (e: CalendarEvent) => {
  if (e.endTime) return e.endTime;
  const [hh, mm] = e.startTime.split(':').map(Number);
  return `${String(Math.min(hh + 2, 23)).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};

/** The event's start as a Date (used for countdowns). */
export const eventStart = (date: string, startTime: string) => {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = (startTime || '00:00').split(':').map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh - WAT_OFFSET_HOURS, mm));
};

const nextDay = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10).replace(/-/g, '');
};

const escapeIcs = (s = '') => s.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');

/** Downloads an .ics file — works with Google, Apple and Outlook calendars. */
export const downloadIcs = (e: CalendarEvent) => {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//KFM Global//Website//EN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@kingdomfellowshipglobal.org`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    // No start time → an all-day event
    ...(e.startTime
      ? [`DTSTART:${toUtcStamp(e.date, e.startTime)}`, `DTEND:${toUtcStamp(e.date, endOrDefault(e))}`]
      : [`DTSTART;VALUE=DATE:${e.date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${nextDay(e.date)}`]),
    `SUMMARY:${escapeIcs(e.title)}`,
    `DESCRIPTION:${escapeIcs(e.description)}`,
    `LOCATION:${escapeIcs(e.location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${e.title.replace(/[^\w]+/g, '-').toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

/** "Friday", "8th Jan, 2027", "6:00 PM" style parts for display. 	ime and t are empty when the event has no set time. */
export const formatEventDate = (date: string, time: string) => {
  const d = eventStart(date, time);
  const opts = { timeZone: 'Africa/Douala' } as const;
  const day = Number(date.slice(8, 10));
  const suffix = day % 10 === 1 && day !== 11 ? 'st' : day % 10 === 2 && day !== 12 ? 'nd' : day % 10 === 3 && day !== 13 ? 'rd' : 'th';
  return {
    weekday: d.toLocaleDateString('en-GB', { ...opts, weekday: 'long' }),
    dayMonthYear: `${day}${suffix} ${d.toLocaleDateString('en-GB', { ...opts, month: 'short' })}, ${date.slice(0, 4)}`,
    monthYear: d.toLocaleDateString('en-GB', { ...opts, month: 'long', year: 'numeric' }),
    time: time ? d.toLocaleTimeString('en-US', { ...opts, hour: 'numeric', minute: '2-digit' }) : '',
    /** " · 6:00 PM", or "" with no set time — append after the date */
    at: time ? ` · ${d.toLocaleTimeString('en-US', { ...opts, hour: 'numeric', minute: '2-digit' })}` : '',
  };
};

/** "6:30 PM" / "18:30" → "18:30". Empty when no time is set; "09:00" when unparseable. */
export const to24h = (time: string) => {
  if (!time?.trim()) return '';
  const m = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return '09:00';
  let h = Number(m[1]);
  const ap = m[3]?.toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${m[2]}`;
};

export const mapsLink = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
