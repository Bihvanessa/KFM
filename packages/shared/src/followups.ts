/**
 * The people who fill in a form on the website and need a worker to follow them up:
 * prayer requests, new visitors (connect cards), the School of Spiritual Foundation and partners.
 * The first status of each list is the one a new form arrives with.
 */
export const PRAYER_STATUSES = ['New', 'Praying', 'Answered', 'Closed'] as const;
export const NEWCOMER_STATUSES = ['New', 'Contacted', 'Settled in'] as const;
export const DISCIPLE_STATUSES = ['Active', 'Completed', 'Stopped'] as const;
export const PARTNER_STATUSES = ['Pending', 'Active', 'Inactive'] as const;

/** The growth pathway in the By-Laws (Romans 10:9 → 1 Peter 4:10). */
export const DISCIPLE_STAGES = [
  'Stage 1: Confession & Salvation (Romans 10:9)',
  'Stage 2: Spiritual Growth (Ephesians 4:11–12)',
  'Stage 3: Character & Fellowship (Galatians 5:22–23)',
  'Stage 4: Leadership & Service (1 Peter 4:10)',
] as const;

/** Event status: drafts are only seen by the Media Team; a cancelled event stays listed so people can be told. */
export const EVENT_STATUSES = ['draft', 'published', 'cancelled'] as const;
