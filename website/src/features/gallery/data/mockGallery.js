// Gallery labels and helpers. The gallery items themselves are saved in the database.

export const SERVICE_CATEGORIES = [
  'All Moments',
  'Photos',
  'Short Videos',
  'Worship & Altar',
  'Capturing Moments',
  'Study of the Word',
  'Prayer Altar',
  'Charity & Outreaches'
];

export const SERVICE_TYPES = [
  'Sunday Kingdom Fellowship',
  'Wednesday School of the Spirit',
  'Friday Online Bible Study',
  'Special Impartation & Convention',
  'Charity & Compassion Mission'
];

// Fixed addresses (website/public/assets), so a pick saved in the database keeps working after rebuilds
export const PRESET_LIBRARY_ASSETS = [
  { name: 'im1 - Prophetic Praise Surge', url: '/assets/im1.jpeg', type: 'image' },
  { name: 'im2 - Sanctuary Prayer Fire', url: '/assets/im2.jpeg', type: 'image' },
  { name: 'im3 - Word & Doctrine Impartation', url: '/assets/im3.jpeg', type: 'image' },
  { name: 'im4 - Altar Call Dedication', url: '/assets/im4.jpeg', type: 'image' },
  { name: 'im5 - Choir High Praise', url: '/assets/im5.jpeg', type: 'image' },
  { name: 'im6 - Compassion & Charity Outreach', url: '/assets/im6.jpeg', type: 'image' },
  { name: 'im7 - Congregational Warm Fellowship', url: '/assets/im7.jpeg', type: 'image' },
  { name: 'imVideo1 - Service Breakthrough Video Capture', url: '/assets/service-clip.mp4', type: 'video' }
];

export const getMomentAgeDays = (serviceDateStr) => {
  if (!serviceDateStr) return 0;
  const serviceDate = new Date(serviceDateStr);
  const now = new Date();
  const diffTime = now.getTime() - serviceDate.getTime();
  return Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
};

export const isMomentExpired = (moment, defaultRetentionDays = 30) => {
  if (moment.isPermanent) return false;
  const limitDays = moment.expiresInDays || defaultRetentionDays;
  const age = getMomentAgeDays(moment.serviceDate);
  return age > limitDays;
};
