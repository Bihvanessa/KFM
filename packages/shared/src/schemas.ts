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
