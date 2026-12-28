/**
 * Domain types, one per planned Supabase table (spec §8).
 * Field names are camelCase on the client; the data layer maps them to snake_case columns.
 * Optional `createdBy` links a record to the profile of the worker who created it.
 */
import type { Department, Role } from './roles';

export type ID = string;
/** ISO date `YYYY-MM-DD` */
export type ISODate = string;
/** ISO date-time, e.g. `2026-10-16 17:40` or full ISO string */
export type ISODateTime = string;

/** draft → pending (waiting for the Lead Pastor) → published */
export type PublishStatus = 'draft' | 'pending' | 'published';
export type AccountStatus = 'Active' | 'Inactive' | 'Pending';

/** profiles */
export interface Profile {
  id: ID;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  department: Department;
  status: AccountStatus;
  photo?: string;
  lastLogin?: ISODateTime;
  submittedAt?: ISODateTime;
  approvedAt?: ISODateTime;
  notes?: string;
}

/** sermons */
export interface Sermon {
  id: ID;
  title: string;
  speaker: string;
  date: ISODate;
  series?: string;
  category?: string;
  scripture?: string;
  description: string;
  audioUrl?: string;
  /** YouTube embed URL — videos are hosted on YouTube, not in Supabase Storage */
  videoUrl?: string;
  thumbnail?: string;
  duration?: string;
  downloads: number;
  views: number;
  status: PublishStatus;
  /** The Lead Pastor's note when a sermon is sent back to the Media Team */
  reviewNote?: string;
  createdBy?: ID;
}

/** Short clip from a sermon, linking to the full message on YouTube */
export interface ShortClip {
  id: ID;
  title: string;
  speaker: string;
  duration: string;
  topic: string;
  excerpt: string;
  youtubeFullUrl: string;
  embedUrl?: string;
  views?: string;
  thumbnail?: string;
}

/** events */
export interface ChurchEvent {
  id: ID;
  title: string;
  date: ISODate;
  time: string;
  location: string;
  isOnline: boolean;
  meetingLink?: string;
  description: string;
  category?: string;
  registeredCount: number;
  maxCapacity?: number;
  /** cancelled: stays on the website marked as cancelled, registration closed, the list kept */
  status: PublishStatus | 'cancelled';
  /** The Lead Pastor's note when an event is sent back */
  reviewNote?: string;
  banner?: string;
  createdBy?: ID;
}

/** event_registrations */
export interface EventRegistration {
  id: ID;
  eventId: ID;
  eventTitle?: string;
  name: string;
  email: string;
  phone?: string;
  tickets: number;
  registeredAt: ISODateTime;
  /** When the person arrived (ticked in at the door by the Secretariat) */
  checkedInAt?: ISODateTime | null;
  /** Added by the Secretariat (phone call, walk-in) rather than on the website */
  addedBy?: string;
}

/** staff */
export interface StaffMember {
  id: ID;
  name: string;
  /** Title / ministry position shown publicly (not a dashboard role) */
  role: string;
  photo?: string;
  bio: string;
  email?: string;
  displayOrder: number;
  isVisible: boolean;
}

/** devotionals */
export interface Devotional {
  id: ID;
  title: string;
  author: string;
  date: ISODate;
  passage?: string;
  content: string;
  status: PublishStatus;
  /** Pastoral Care chose to show it on the public website (off by default: workers only). */
  showOnWebsite?: boolean;
  createdBy?: ID;
}

/** announcements */
export interface Announcement {
  id: ID;
  title: string;
  message: string;
  startDate: ISODate;
  endDate: ISODate;
  priority: 'High' | 'Medium' | 'Low';
  status: 'active' | 'inactive';
  /** The worker chose to also show it on the public website (off by default: dashboard only). */
  showOnWebsite?: boolean;
  createdBy?: ID;
}

/** livestream (single current record) */
export interface Livestream {
  title: string;
  embedUrl: string;
  isLive: boolean;
  viewers?: number;
  updatedBy?: ID;
  updatedAt?: ISODateTime;
}

/** Fapshi transaction states, plus manual records entered by the treasury. */
export type DonationStatus = 'Pending' | 'Completed' | 'Failed' | 'Expired' | 'Audited';

/** donations */
export interface Donation {
  id: ID;
  donorName: string;
  donorEmail?: string;
  donorPhone?: string;
  amount: number;
  currency: 'XAF';
  purpose: string;
  paymentMethod: string;
  date: ISODateTime;
  status: DonationStatus;
  /** Fapshi transaction id — set only by the server */
  providerTransId?: string;
}

/** finance_entries: money in and out recorded by the Treasurer (online gifts are added read-only) */
export interface FinanceEntry {
  id: ID;
  kind: 'income' | 'expense';
  date: ISODate;
  amount: number;
  category: string;
  /** Who it came from (money in) or who was paid (money out) */
  party: string;
  method: string;
  /** Receipt or transaction number */
  reference: string;
  note: string;
  recordedBy: string;
  recordedAt: ISODateTime;
  /** True for a confirmed online gift: shown in the reports, never edited by hand */
  online?: boolean;
}

/**
 * Someone a worker follows up after a website form: prayer request, new visitor (connect card),
 * School of Spiritual Foundation or partner. Status lists are in followups.ts.
 */
export interface FollowUp {
  id: ID;
  name: string;
  email?: string | null;
  phone?: string | null;
  status: string;
  /** Private notes of the team that follows them up */
  note?: string | null;
  /** The worker who last changed it */
  handledBy?: string | null;
  /** When the form came in */
  submittedAt: ISODateTime;
  /** Prayer request */
  subject?: string;
  message?: string;
  /** New visitor */
  guestStatus?: string;
  prayerRequest?: string | null;
  /** School of Spiritual Foundation */
  currentStage?: string;
  armInterest?: string | null;
  background?: string | null;
  /** Partner */
  pillar?: string;
  country?: string | null;
  city?: string | null;
  commitmentNotes?: string | null;
  /** The partner number given to them on the website */
  reference?: string;
}

/** contact_messages */
export interface ContactMessage {
  id: ID;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  submittedAt: ISODateTime;
  status: 'New' | 'Read' | 'Replied' | 'Archived' | string;
}

export type MailStatus = 'new' | 'read' | 'replied' | 'archived';

export interface MailAttachment {
  id: string;
  filename: string;
  contentType: string;
  size?: number;
}

/** mail_messages — one email in the church Mailbox: received at contact@/info@ ("in") or a reply sent from the dashboard ("out"). */
export interface MailMessage {
  id: ID;
  direction: 'in' | 'out';
  /** The first email of the conversation; replies share it */
  threadId: ID;
  /** Which church address it was sent to (in) or from (out): 'contact' | 'info' */
  mailbox: string;
  fromEmail: string;
  fromName: string;
  to: string[];
  cc: string[];
  subject: string;
  /** Plain text of the email (HTML emails are converted) */
  text: string;
  attachments: MailAttachment[];
  /** Received: new | read | replied | archived. A reply sent from the dashboard: sent */
  status: MailStatus | 'sent';
  /** Worker who sent the reply (out) or last changed the status (in) */
  handledBy?: string | null;
  /** Gmail addresses a copy was forwarded to */
  forwardedTo: string[];
  createdAt: ISODateTime;
}

/** One line of the Mailbox list: the first email of a conversation with its latest activity */
export interface MailThread extends Omit<MailMessage, 'text'> {
  preview: string;
  replies: number;
  lastAt: ISODateTime;
}

/** featured_event (single record, managed by the Media Team, shown on the homepage) */
export interface FeaturedEvent {
  isVisible: boolean;
  eyebrow: string;
  title: string;
  subtitle?: string;
  ministers?: string;
  date: ISODate;
  /** 24h `HH:mm` */
  startTime: string;
  endTime?: string;
  venue: string;
  address?: string;
  poster: string;
  /** Where "Register" points: an internal path (`/events/event-1`) or external URL */
  registerLink?: string;
  updatedBy?: string;
  updatedAt?: ISODateTime;
}

/** promo_cards — large image cards on the homepage ("What's happening"), Media Team */
export interface PromoCard {
  id: ID;
  title: string;
  text: string;
  image: string;
  ctaLabel: string;
  ctaLink: string;
  isVisible: boolean;
  order: number;
  /** 'poster': a designed flyer, shown whole with the text below it. Default 'photo': text over the picture. */
  kind?: 'photo' | 'poster';
}

/** ongoing_program — a multi-day programme in progress (e.g. a 30-day prayer challenge), Media Team. */
export interface OngoingProgram {
  isVisible: boolean;
  title: string;
  /** Short line shown with the title, e.g. the daily focus */
  focus?: string;
  leader?: string;
  /** Inclusive, YYYY-MM-DD */
  startDate: ISODate;
  /** Inclusive, YYYY-MM-DD; the programme ends at 23:59 WAT that day */
  endDate: ISODate;
  poster?: string;
  ctaLabel?: string;
  ctaLink?: string;
  /** The button opens WhatsApp choices (the church group, or a private chat with a church number) instead of ctaLink. */
  joinOnWhatsApp?: boolean;
  updatedBy?: string;
  updatedAt?: ISODateTime;
}

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

/** appointments — booked from the public site, handled by pastoral care */
export interface Appointment {
  id: ID;
  name: string;
  email: string;
  phone?: string;
  meetWith: string;
  reason: string;
  preferredDate: ISODate;
  preferredTime: string;
  message?: string;
  submittedAt: ISODateTime;
  status: AppointmentStatus;
  /** Day and time Pastoral Care agreed with the person (set when confirming). */
  confirmedDate?: ISODate;
  /** 24h "HH:mm" */
  confirmedTime?: string;
  /** Private note for Pastoral Care only; never shown to the person. */
  pastorNote?: string;
  /** Why it was cancelled (shared with the person if they are told). */
  cancelReason?: string;
}

/** system_logs */
export interface SystemLog {
  id: ID;
  user: string;
  role: Role | 'Guest' | string;
  action: string;
  entity: string;
  description: string;
  timestamp: ISODateTime;
  userId?: ID;
}
