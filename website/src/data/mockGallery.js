import im1 from '../assets/im1.jpeg';
import im2 from '../assets/im2.jpeg';
import im3 from '../assets/im3.jpeg';
import im4 from '../assets/im4.jpeg';
import im5 from '../assets/im5.jpeg';
import im6 from '../assets/im6.jpeg';
import im7 from '../assets/im7.jpeg';
import imVideo1 from '../assets/WhatsApp Video 2026-10-11 at 2.38.16 PM.mp4';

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
  'Sunday Celebration Service',
  'Midweek Discipleship & Word',
  'Friday Fire Vigil',
  'Special Impartation & Convention',
  'Charity & Compassion Mission'
];

export const PRESET_LIBRARY_ASSETS = [
  { name: 'im1 - Prophetic Praise Surge', url: im1, type: 'image' },
  { name: 'im2 - Sanctuary Prayer Fire', url: im2, type: 'image' },
  { name: 'im3 - Word & Doctrine Impartation', url: im3, type: 'image' },
  { name: 'im4 - Altar Call Dedication', url: im4, type: 'image' },
  { name: 'im5 - Choir High Praise', url: im5, type: 'image' },
  { name: 'im6 - Compassion & Charity Outreach', url: im6, type: 'image' },
  { name: 'im7 - Congregational Warm Fellowship', url: im7, type: 'image' },
  { name: 'imVideo1 - Service Breakthrough Video Capture', url: imVideo1, type: 'video' }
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

export const initialGalleryMoments = [
  {
    id: 'moment-1',
    title: 'Sunday Prophetic Worship & Altar Surge',
    caption: 'The Holy Ghost power fell mightily during congregational adoration and worship in the cathedral sanctuary.',
    mediaType: 'image',
    mediaUrl: im1,
    thumbnailUrl: im1,
    serviceDate: '2026-10-18',
    serviceType: 'Sunday Celebration Service',
    category: 'Worship & Altar',
    uploadedBy: 'Samuel Tanyi (Media Team)',
    uploadedAt: '2026-10-18 11:30',
    expiresInDays: 30,
    isPermanent: false,
    likesCount: 68,
    viewsCount: 312
  },
  {
    id: 'moment-2',
    title: 'Capturing the Power: Service Breakthrough Moment',
    caption: 'Spiritual breakthrough captured live in the congregation during prophetic ministration and thanksgiving celebration.',
    mediaType: 'video',
    mediaUrl: imVideo1,
    thumbnailUrl: im2,
    serviceDate: '2026-10-18',
    serviceType: 'Sunday Celebration Service',
    category: 'Capturing Moments',
    duration: '0:42',
    uploadedBy: 'Samuel Tanyi (Media Team)',
    uploadedAt: '2026-10-18 12:05',
    expiresInDays: 30,
    isPermanent: false,
    likesCount: 94,
    viewsCount: 540
  },
  {
    id: 'moment-3',
    title: 'Consecrated Watchmen & Prayer Altar',
    caption: 'Intercessors lifting their voices in deep alignment with heaven before the throne of grace.',
    mediaType: 'image',
    mediaUrl: im2,
    thumbnailUrl: im2,
    serviceDate: '2026-10-16',
    serviceType: 'Friday Fire Vigil',
    category: 'Prayer Altar',
    uploadedBy: 'John Ewane (Media Assistant)',
    uploadedAt: '2026-10-16 23:40',
    expiresInDays: 30,
    isPermanent: false,
    likesCount: 45,
    viewsCount: 198
  },
  {
    id: 'moment-4',
    title: 'Study of the Word & Discipleship Impartation',
    caption: 'Prophet Joseph Munary unpacking the mysteries of Kingdom Destiny and walking in supernatural faith.',
    mediaType: 'image',
    mediaUrl: im3,
    thumbnailUrl: im3,
    serviceDate: '2026-10-14',
    serviceType: 'Midweek Discipleship & Word',
    category: 'Study of the Word',
    uploadedBy: 'Samuel Tanyi (Media Team)',
    uploadedAt: '2026-10-14 19:15',
    expiresInDays: 30,
    isPermanent: true, // Permanent historical capture
    likesCount: 82,
    viewsCount: 410
  },
  {
    id: 'moment-5',
    title: 'Altar Call & Young Disciples Consecration',
    caption: 'Believers taking their steps of faith into the Discipleship Pathway and dedicating their hearts.',
    mediaType: 'image',
    mediaUrl: im4,
    thumbnailUrl: im4,
    serviceDate: '2026-10-11',
    serviceType: 'Sunday Celebration Service',
    category: 'Worship & Altar',
    uploadedBy: 'Samuel Tanyi (Media Team)',
    uploadedAt: '2026-10-11 12:45',
    expiresInDays: 30,
    isPermanent: false,
    likesCount: 57,
    viewsCount: 280
  },
  {
    id: 'moment-6',
    title: 'Sanctuary Choir Praise & High Exaltation',
    caption: 'Voices joined as one in high spiritual praise, igniting great joy and reverence throughout the auditorium.',
    mediaType: 'image',
    mediaUrl: im5,
    thumbnailUrl: im5,
    serviceDate: '2026-10-11',
    serviceType: 'Sunday Celebration Service',
    category: 'Capturing Moments',
    uploadedBy: 'John Ewane (Media Assistant)',
    uploadedAt: '2026-10-11 10:15',
    expiresInDays: 30,
    isPermanent: false,
    likesCount: 63,
    viewsCount: 345
  },
  {
    id: 'moment-7',
    title: 'Compassion & Charity Outreach Moment',
    caption: 'Demonstrating Christ’s love tangibly by blessing widows, orphans, and families in the community.',
    mediaType: 'image',
    mediaUrl: im6,
    thumbnailUrl: im6,
    serviceDate: '2026-10-08',
    serviceType: 'Charity & Compassion Mission',
    category: 'Charity & Outreaches',
    uploadedBy: 'Samuel Tanyi (Media Team)',
    uploadedAt: '2026-10-08 16:30',
    expiresInDays: 30,
    isPermanent: true, // Permanent milestone
    likesCount: 110,
    viewsCount: 620
  },
  {
    id: 'moment-8',
    title: 'Fellowship & Warm Welcome in the Foyer',
    caption: 'Saints rejoicing and embracing first-time visitors after a transforming encounter in God’s presence.',
    mediaType: 'image',
    mediaUrl: im7,
    thumbnailUrl: im7,
    serviceDate: '2026-10-04',
    serviceType: 'Sunday Celebration Service',
    category: 'Capturing Moments',
    uploadedBy: 'John Ewane (Media Assistant)',
    uploadedAt: '2026-10-04 13:00',
    expiresInDays: 30,
    isPermanent: false,
    likesCount: 49,
    viewsCount: 220
  },
  // Demonstrating older service moments that exceed standard 30-day retention for auto-purge testing
  {
    id: 'moment-old-1',
    title: 'September Thanksgiving & Fruitfulness Praise',
    caption: 'Previous month Sunday service capture preserved in archive, now past standard 30-day window.',
    mediaType: 'image',
    mediaUrl: im1,
    thumbnailUrl: im1,
    serviceDate: '2026-09-08',
    serviceType: 'Sunday Celebration Service',
    category: 'Worship & Altar',
    uploadedBy: 'Samuel Tanyi (Media Team)',
    uploadedAt: '2026-09-08 12:00',
    expiresInDays: 30,
    isPermanent: false, // Will be flagged as expired (>30 days) so media team can test auto-purge or manual delete!
    likesCount: 28,
    viewsCount: 142
  }
];
