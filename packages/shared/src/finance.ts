/**
 * Church finances (Treasurer). Money in and money out are recorded as entries; online gifts
 * (Fapshi, later) are added to the same reports automatically once they are confirmed.
 */

export const FINANCE_KINDS = ['income', 'expense'] as const;
export type FinanceKind = (typeof FINANCE_KINDS)[number];

/** Counted in the balance, but not as money received in that month. */
export const OPENING_BALANCE = 'Opening balance';

export const INCOME_CATEGORIES = [
  'Tithe',
  'Sunday offering',
  'Thanksgiving & special offering',
  'Building fund',
  'Missions & outreach',
  'Charity & needy relief',
  'Partnership',
  'Donation',
  'Other income',
  OPENING_BALANCE,
] as const;

export const EXPENSE_CATEGORIES = [
  'Rent & building',
  'Electricity & water',
  'Sound, media & equipment',
  'Internet & phone',
  'Outreach & missions',
  'Charity & welfare',
  'Pastoral support',
  'Events & programmes',
  'Transport',
  'Office & supplies',
  'Repairs & maintenance',
  'Bank & Mobile Money charges',
  'Other expense',
] as const;

/** How money was received or paid, as the Treasurer records it. */
export const FINANCE_METHODS = ['Cash', 'MTN Mobile Money', 'Orange Money', 'Bank transfer', 'Cheque'] as const;
