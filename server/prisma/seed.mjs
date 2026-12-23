// Loads the church's real starting content into the database.
// Safe to run again: records are matched (by title, or key = "main") and updated, never duplicated.
//
// Only verified information goes here. Placeholder sermons, made-up staff and sample
// donations/messages are deliberately left out — those are added through the dashboard.
//
// Images point at files in website/public/assets (served at /assets/...).
// Run: npm run db:seed -w server
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/** Create or update a record identified by `where` (a non-unique field such as title). */
async function upsertBy(model, where, data) {
  const existing = await prisma[model].findFirst({ where });
  if (existing) return prisma[model].update({ where: { id: existing.id }, data });
  return prisma[model].create({ data });
}

async function main() {
  // ── Events ──
  const crossover = await upsertBy('event', { title: 'Crossover Service' }, {
    title: 'Crossover Service',
    date: '2026-12-31',
    time: '8:00 PM',
    location: 'Behind Gendarmerie, Mbankolo, Yaoundé',
    isOnline: false,
    description:
      'Theme: "Birthing forth a new season by travail."\n\nCross from 2026 into 2027 in worship, prayer and thanksgiving with Prophet Joseph Munary. Starts 8 pm prompt — come with your family and friends.\n\nEnquiries (call or chat): +237 673 384 168 / +237 682 168 424',
    category: 'Special',
    banner: '/assets/posters/crossover-2026.jpg',
    status: 'PUBLISHED',
  });

  const outreach = await upsertBy('event', { title: 'Partner with us: New Year Outreach' }, {
    title: 'Partner with us: New Year Outreach',
    date: '2027-01-02',
    time: '', // only the date is announced
    location: 'Orphanages & vulnerable communities, Yaoundé',
    isOnline: false,
    description:
      'Our annual New Year outreach to the less privileged: bringing hope, food, clothes and joy to orphanages and vulnerable communities. Let us touch lives together as we step into the new year.\n\nHow you can partner: donate funds · sponsor meals · give clothes and supplies · join the outreach team.\n\nDonations and financial partnership (Mbiniwoh Munary Anubeb):\nMTN Mobile Money: +237 672 374 397\nOrange Money: +237 696 133 719\nUBA: 06068016760\n\nInquiries, volunteering and drop-offs: 679 023 710 / 650 910 366',
    category: 'Outreach',
    banner: '/assets/posters/new-year-outreach-2027.jpg',
    status: 'PUBLISHED',
  });

  // ── Homepage: featured event ──
  const featured = {
    isVisible: true,
    eyebrow: 'Into 2027',
    title: 'Crossover Service',
    subtitle: 'Theme: “Birthing forth a new season by travail.” Cross into 2027 in worship, prayer and thanksgiving.',
    ministers: 'Prophet Joseph Munary',
    date: '2026-12-31',
    startTime: '20:00',
    venue: 'Behind Gendarmerie, Mbankolo',
    address: 'Yaoundé, Cameroon',
    poster: '/assets/posters/crossover-2026.jpg',
    registerLink: `/events/${crossover.id}`,
    updatedBy: 'seed',
  };
  await prisma.featuredEvent.upsert({ where: { key: 'main' }, create: featured, update: featured });

  // ── Homepage: ongoing programme ──
  const program = {
    isVisible: true,
    title: '30 Days Prayer Challenge',
    focus: 'Praying in tongues every day',
    leader: 'Prophet Joseph Munary',
    startDate: '2026-12-02',
    endDate: '2026-12-31',
    poster: '/assets/posters/prayer-challenge-2026.jpg',
    ctaLabel: 'Join the challenge',
    ctaLink: '/contact',
    updatedBy: 'seed',
  };
  await prisma.ongoingProgram.upsert({ where: { key: 'main' }, create: program, update: program });

  // ── Homepage: promo cards ──
  await upsertBy('promoCard', { title: 'Partner with us: New Year Outreach' }, {
    title: 'Partner with us: New Year Outreach',
    text: 'On 2 January 2027 we bring food, clothes and joy to orphanages and vulnerable communities. Donate, sponsor meals, give clothes and supplies, or join the outreach team.',
    image: '/assets/posters/new-year-outreach-2027.jpg',
    ctaLabel: 'How to partner',
    ctaLink: `/events/${outreach.id}`,
    kind: 'POSTER',
    isVisible: true,
    order: 1,
  });
  await upsertBy('promoCard', { title: 'Serve on a team' }, {
    title: 'Serve on a team',
    text: 'Media, choir, ushering, intercession — there is a place for your gifts in the house of God.',
    image: '/assets/im3.jpeg',
    ctaLabel: 'Get involved',
    ctaLink: '/contact',
    kind: 'PHOTO',
    isVisible: true,
    order: 2,
  });

  // ── Leadership (only the confirmed lead pastor; others are added from the dashboard) ──
  await upsertBy('staffMember', { name: 'Prophet Joseph Munary' }, {
    name: 'Prophet Joseph Munary',
    title: 'Lead Pastor & Founder',
    photo: '/assets/im1.jpeg',
    bio: 'Prophet Joseph Munary is a dynamic preacher, visionary prophet, and teacher of the Word called to raise transformed believers who exercise kingdom influence in all spheres of life.',
    email: null, // TODO: real address not confirmed yet
    displayOrder: 1,
    isVisible: true,
  });

  // ── Settings ──
  await prisma.gallerySettings.upsert({ where: { key: 'main' }, create: {}, update: {} });

  const counts = {
    events: await prisma.event.count(),
    featured_event: await prisma.featuredEvent.count(),
    ongoing_program: await prisma.ongoingProgram.count(),
    promo_cards: await prisma.promoCard.count(),
    staff: await prisma.staffMember.count(),
    gallery_settings: await prisma.gallerySettings.count(),
  };
  console.log('Seeded:', counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
