/** Official church identity — use these constants instead of hard-coding the name. */
export const BRAND = {
  name: 'Kingdom Fellowship Ministry Global',
  shortName: 'KFM Global',
  abbreviation: 'KFM',
  city: 'Yaoundé',
  country: 'Cameroon',
  currency: 'XAF',
} as const;

/** Brand palette (sampled from the official logo). Keep in sync with tailwind.config. */
export const BRAND_COLORS = {
  blue: '#1069A9',
  blueDark: '#0D568B',
  red: '#EF1827',
  redDeep: '#D61522',
  navy: '#071D33',
  ink: '#0B2239',
  surface: '#F6F9FC',
} as const;
