/** Official church identity — use these constants instead of hard-coding the name. */
export const BRAND = {
  name: 'Kingdom Fellowship Ministry Global',
  shortName: 'KFM Global',
  abbreviation: 'KFM',
  city: 'Yaoundé',
  country: 'Cameroon',
  currency: 'XAF',
} as const;

/** Public contact details. TODO: confirm real values with the church office. */
export const CONTACT = {
  phone: '+237 6 71 81 39 67',
  /** Second line, shown next to the main number */
  phoneAlt: '+237 6 76 85 27 58',
  whatsapp: '+237 6 71 81 39 67',
  /** The number shown on the Support (giving) page */
  givingPhone: '+237 50910366',
  email: 'contact@kingdomfellowshipglobal.org',
  address: 'Behind Gendarmerie, Mbankolo, Yaoundé, Cameroon',
  /** The same address in two lines: street area, then city */
  addressLine: 'Behind Gendarmerie, Mbankolo',
  addressCity: 'Yaoundé, Cameroon',
  /** Gendarmerie Mbankolo on Google Maps (Rue Max Kamwa, plus code VFWR+XG2); the church is just behind it */
  mapsCoords: '3.897393,11.4912764',
  /** Opens Google Maps with the route from where the visitor is */
  mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=3.897393%2C11.4912764',
  /** Map shown inside the website pages */
  mapEmbedUrl: 'https://maps.google.com/maps?q=3.897393,11.4912764&z=16&output=embed',
  officeHours: 'Tuesday – Friday, 9:00 – 17:00',
} as const;

/** The church's email addresses. Mail to them lands in the dashboard Mailbox; replies are sent from them. */
export const MAILBOXES = [
  { key: 'contact', label: 'Contact', address: 'contact@kingdomfellowshipglobal.org' },
  { key: 'info', label: 'Info', address: 'info@kingdomfellowshipglobal.org' },
] as const;
export type MailboxKey = (typeof MAILBOXES)[number]['key'];
export const MAIL_DOMAIN = 'kingdomfellowshipglobal.org';

export const SERVICE_TIMES = [
  // Written with AM/PM so nobody reads the end time as the start (Wednesday starts at 4 in the afternoon)
  // note: a short extra line shown under the name where there is room ('' = none)
  { day: 'Sunday', label: 'Kingdom Fellowship', note: '', time: '8:00 AM' }, // one service, starting at 8
  { day: 'Wednesday', label: 'School of the Spirit', note: 'Discipleship meeting', time: '4:00 – 6:00 PM' },
  { day: 'Friday', label: 'Online Bible Study', note: '', time: '9:00 – 10:00 PM' },
] as const;

/** Official social accounts. Empty url = not shown. TODO: fill in real profile links. */
export const SOCIAL_LINKS = [
  { key: 'youtube', label: 'YouTube', url: '' },
  { key: 'facebook', label: 'Facebook', url: '' },
  { key: 'instagram', label: 'Instagram', url: '' },
  { key: 'whatsapp', label: 'WhatsApp', url: 'https://chat.whatsapp.com/LaYObskHjrHFz9MDPFtLmS' },
] as const;

export type SocialKey = (typeof SOCIAL_LINKS)[number]['key'];

/** Brand palette (sampled from the official logo). Keep in sync with tailwind.config. */
export const BRAND_COLORS = {
  blue: '#1069A9',
  blueDark: '#0D568B',
  red: '#EF1827',
  redDeep: '#D61522',
  /** Soft red for buttons/accents — lighter than the alert red, still 4.7:1 with white text */
  rose: '#E04F5F',
  navy: '#071D33',
  ink: '#0B2239',
  surface: '#F6F9FC',
} as const;
