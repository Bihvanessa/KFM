import type { FeaturedEvent, PromoCard } from '@kfm/shared';
import posterImg from '@/assets/im5.jpeg';
import worshipImg from '@/assets/im7.jpeg';
import mediaTeamImg from '@/assets/im3.jpeg';
import choirImg from '@/assets/im2.jpeg';

/**
 * PLACEHOLDER content. The Media Team replaces it from Dashboard → Homepage Highlights.
 * Photos are real KFM service photos.
 */
export const initialFeaturedEvent: FeaturedEvent = {
  isVisible: true,
  eyebrow: 'School of the Spirit',
  title: 'Mountains of Influence',
  subtitle: 'An evening of teaching, prayer and impartation for every believer called to shape their world.',
  ministers: 'Prophet Joseph Munary & KFM ministers',
  date: '2027-01-13',
  startTime: '18:00',
  endTime: '20:30',
  venue: 'KFM Main Sanctuary',
  address: 'Yaoundé, Centre Region, Cameroon',
  poster: posterImg,
  registerLink: '/events',
};

export const initialPromoCards: PromoCard[] = [
  {
    id: 'promo-1',
    title: 'Crossover Night 2026',
    text: 'End the year in worship and step into 2027 in prayer. 31 December, from 21:00 — bring your family and friends.',
    image: worshipImg,
    ctaLabel: 'Learn more',
    ctaLink: '/events',
    isVisible: true,
    order: 1,
  },
  {
    id: 'promo-2',
    title: 'Serve on a team',
    text: 'Media, choir, ushering, intercession — there is a place for your gifts in the house of God.',
    image: mediaTeamImg,
    ctaLabel: 'Get involved',
    ctaLink: '/contact',
    isVisible: true,
    order: 2,
  },
  {
    id: 'promo-3',
    title: 'Worship & Music',
    text: 'The KFM choir rehearses every Saturday afternoon. Come lift up His name with us.',
    image: choirImg,
    ctaLabel: 'Join the choir',
    ctaLink: '/contact',
    isVisible: false,
    order: 3,
  },
];
