import type { FeaturedEvent, OngoingProgram, PromoCard } from '@kfm/shared';
import crossoverPoster from '@/assets/posters/crossover-2026.jpg';
import outreachPoster from '@/assets/posters/new-year-outreach-2027.jpg';
import prayerPoster from '@/assets/posters/prayer-challenge-2026.jpg';
import mediaTeamImg from '@/assets/im3.jpeg';
import choirImg from '@/assets/im2.jpeg';

/**
 * Starting content until Supabase is connected. The Media Team edits it from
 * Dashboard → Homepage Highlights. Posters are the church's own flyers.
 */
export const initialFeaturedEvent: FeaturedEvent = {
  isVisible: true,
  eyebrow: 'Into 2027',
  title: 'Crossover Service',
  subtitle: 'Theme: “Birthing forth a new season by travail.” Cross into 2027 in worship, prayer and thanksgiving.',
  ministers: 'Prophet Joseph Munary',
  date: '2026-12-31',
  startTime: '20:00',
  venue: 'Behind Gendarmerie, Mbankolo',
  address: 'Yaoundé, Cameroon',
  poster: crossoverPoster,
  registerLink: '/events/event-1',
};

export const initialOngoingProgram: OngoingProgram = {
  isVisible: true,
  title: '30 Days Prayer Challenge',
  focus: 'Praying in tongues every day',
  leader: 'Prophet Joseph Munary',
  startDate: '2026-12-02',
  endDate: '2026-12-31',
  poster: prayerPoster,
  ctaLabel: 'Join the challenge',
  ctaLink: '',
  joinOnWhatsApp: true,
};

export const initialPromoCards: PromoCard[] = [
  {
    id: 'promo-1',
    title: 'Partner with us: New Year Outreach',
    text: 'On 2 January 2027 we bring food, clothes and joy to orphanages and vulnerable communities. Donate, sponsor meals, give clothes and supplies, or join the outreach team.',
    image: outreachPoster,
    ctaLabel: 'How to partner',
    ctaLink: '/events/event-6',
    isVisible: true,
    order: 1,
    kind: 'poster',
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
