/**
 * Validation for public forms. Used by the website and the mobile app, and later
 * re-used in Supabase Edge Functions so the server validates with the same rules.
 */
import { z } from 'zod';

/** Cameroon phone: optional +237, then 9 digits starting with 2 or 6. Spaces/dashes allowed. */
const cameroonPhone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ''))
  .refine((v) => /^(\+?237)?[26]\d{8}$/.test(v), 'Enter a valid Cameroon phone number');

const name = z.string().trim().min(2, 'Please enter your full name').max(120);
const email = z.string().trim().toLowerCase().email('Enter a valid email address');

export const contactMessageSchema = z.object({
  name,
  email,
  phone: cameroonPhone.optional().or(z.literal('')),
  subject: z.string().trim().min(3, 'Add a short subject').max(150),
  message: z.string().trim().min(10, 'Message is too short').max(5000),
});
export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

export const eventRegistrationSchema = z.object({
  eventId: z.string().min(1),
  name,
  email,
  phone: cameroonPhone.optional().or(z.literal('')),
  tickets: z.coerce.number().int().min(1).max(20),
});
export type EventRegistrationInput = z.infer<typeof eventRegistrationSchema>;

export const APPOINTMENT_WITH = ['Senior Pastor', 'Assistant Pastor', 'Church Office'] as const;
export const APPOINTMENT_REASONS = [
  'Pastoral counselling',
  'Prayer & ministration',
  'Marriage counselling',
  'Baby dedication / Baptism',
  'Membership & new believers',
  'Other',
] as const;
export const APPOINTMENT_SLOTS = ['Morning (9:00 – 12:00)', 'Afternoon (14:00 – 17:00)'] as const;

/** `today` is injectable so tests (and the server) decide what "today" is. */
export const makeAppointmentSchema = (today: string = new Date().toISOString().slice(0, 10)) =>
  z.object({
    name,
    email,
    phone: cameroonPhone.optional().or(z.literal('')),
    meetWith: z.enum(APPOINTMENT_WITH),
    reason: z.enum(APPOINTMENT_REASONS),
    preferredDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date')
      .refine((d) => d > today, 'Choose a date from tomorrow onwards'),
    preferredTime: z.enum(APPOINTMENT_SLOTS),
    message: z.string().trim().max(2000).optional().or(z.literal('')),
  });
export const appointmentSchema = makeAppointmentSchema();
export type AppointmentInput = z.infer<typeof appointmentSchema>;

export const PAYMENT_METHODS = ['MTN Mobile Money', 'Orange Money', 'Card'] as const;

/** What the giver submits. Amount/status are confirmed server-side by Fapshi, never trusted from the client. */
export const donationIntentSchema = z.object({
  donorName: z.string().trim().max(120).optional().or(z.literal('')),
  donorEmail: email.optional().or(z.literal('')),
  donorPhone: cameroonPhone,
  amount: z.coerce.number().int().min(100, 'Minimum gift is 100 XAF').max(10_000_000),
  purpose: z.string().trim().min(2),
  paymentMethod: z.enum(PAYMENT_METHODS),
});
export type DonationIntentInput = z.infer<typeof donationIntentSchema>;

export const workerLoginSchema = z.object({
  email,
  password: z.string().min(8, 'Password must be at least 8 characters'),
});
export type WorkerLoginInput = z.infer<typeof workerLoginSchema>;

/** Returns `{ field: firstMessage }` — handy for showing inline form errors. */
export const fieldErrors = (error: z.ZodError): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!out[key]) out[key] = issue.message;
  }
  return out;
};
