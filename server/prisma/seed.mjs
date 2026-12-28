// Loads the church's starting content into the database: the sermons, clips, events, announcements,
// devotionals, leaders, homepage highlights, livestream and service gallery the website shows today.
//
// Safe to run again: records are matched (by title / name, or key = "main") and updated, never duplicated.
// `--fresh` first empties the content lists (never workers, sessions or the activity log).
//
// Not loaded on purpose: sample appointment requests, contact messages, event registrations and gifts.
// Those are made by real visitors, so the inboxes start empty.
//
// Images point at files in website/public/assets (served at /assets/...).
// Run: npm run db:seed -w server            (add -- --fresh to start the content over)
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const fresh = process.argv.includes('--fresh');

/** Create or update a record identified by `where` (a non-unique field such as title). */
async function upsertBy(model, where, data) {
  const existing = await prisma[model].findFirst({ where });
  if (existing) return prisma[model].update({ where: { id: existing.id }, data });
  return prisma[model].create({ data });
}

const CONTENT = [
  'eventRegistration', 'event', 'sermon', 'shortClip', 'devotional', 'announcement', 'promoCard',
  'staffMember', 'galleryMoment', 'featuredEvent', 'ongoingProgram', 'livestream', 'gallerySettings',
];

async function main() {
  if (fresh) {
    for (const m of CONTENT) await prisma[m].deleteMany({});
    console.log('Content lists emptied.');
  }

  // ── Events ──
  const events = [
    {
      title: 'Crossover Service', date: '2026-12-31', time: '8:00 PM', location: 'Behind Gendarmerie, Mbankolo, Yaoundé',
      description: 'Theme: "Birthing forth a new season by travail."\n\nCross from 2026 into 2027 in worship, prayer and thanksgiving with Prophet Joseph Munary. Starts 8 pm prompt — come with your family and friends.\n\nEnquiries (call or chat): +237 673 384 168 / +237 682 168 424',
      category: 'Special', registeredCount: 412, maxCapacity: 600, status: 'published', banner: '/assets/posters/crossover-2026.jpg',
    },
    {
      title: 'School of the Spirit', date: '2027-01-06', time: '4:00 PM', location: 'Behind Gendarmerie, Mbankolo, Yaoundé',
      description: 'Dig deeper into the Word and stand in the gap for our families, city and nation.',
      category: 'Bible Study', registeredCount: 120, maxCapacity: 250, status: 'published', banner: '/assets/im2.jpeg',
    },
    {
      title: 'Church Fellowship Day', date: '2027-01-24', time: '3:00 PM', location: 'Church Premises',
      description: 'Food, games and fellowship for every age. Bring a friend and let us build stronger bonds as a family.',
      category: 'Fellowship', registeredCount: 96, maxCapacity: 350, status: 'published', banner: '/assets/im3.jpeg',
    },
    {
      title: 'Youth & Career Empowerment Summit', date: '2027-02-13', time: '11:00 AM', location: 'KFM Multipurpose Hall, Yaoundé',
      description: 'Equipping young believers with leadership, career excellence, financial wisdom and kingdom purpose.',
      category: 'Conference', registeredCount: 160, maxCapacity: 250, status: 'published', banner: '/assets/im4.jpeg',
    },
    {
      title: 'Global Online Intercession Service', date: '2026-10-18', time: '8:00 PM', location: 'YouTube Live', isOnline: true,
      meetingLink: 'https://www.youtube.com',
      description: 'A global virtual altar praying for the nations, our families and the church.',
      category: 'Prayer Meeting', registeredCount: 520, maxCapacity: 1000, status: 'published', banner: '/assets/im1.jpeg',
    },
    {
      title: 'Partner with us: New Year Outreach', date: '2027-01-02', time: '', location: 'Orphanages & vulnerable communities, Yaoundé',
      description: 'Our annual New Year outreach to the less privileged: bringing hope, food, clothes and joy to orphanages and vulnerable communities. Let us touch lives together as we step into the new year.\n\nHow you can partner: donate funds · sponsor meals · give clothes and supplies · join the outreach team.\n\nDonations and financial partnership (Mbiniwoh Munary Anubeb):\nMTN Mobile Money: +237 672 374 397\nOrange Money: +237 696 133 719\nUBA: 06068016760\n\nInquiries, volunteering and drop-offs: 679 023 710 / 650 910 366',
      category: 'Outreach', registeredCount: 38, maxCapacity: 120, status: 'published', banner: '/assets/posters/new-year-outreach-2027.jpg',
    },
    {
      title: 'Couples’ Evening', date: '2027-02-13', time: '5:00 PM', location: 'KFM Multipurpose Hall, Yaoundé',
      description: 'An evening of teaching, prayer and dinner for married and engaged couples. Registration is per couple.',
      category: 'Fellowship', registeredCount: 0, maxCapacity: 80, status: 'pending', banner: '',
    },
  ];
  const ids = {};
  for (const e of events) ids[e.title] = (await upsertBy('event', { title: e.title }, e)).id;

  // ── Sermons & clips ──
  const sermons = [
    {
      title: 'Walking in Divine Purpose & Spiritual Sonship', speaker: 'Prophet Joseph Munary', date: '2026-08-24', series: 'Kingdom Destiny',
      category: 'Study of the Word', scripture: 'Jeremiah 29:11-13',
      description: 'Discover God’s blueprint for your life and step into your ordained destiny with boldness and spiritual authority. Unpacks how to discern God’s voice in seasons of transition.',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', duration: '48 mins', downloads: 342, views: 1250, thumbnail: '/assets/im6.jpeg',
    },
    {
      title: 'The Mysteries of Prevailing Prayer', speaker: 'Prophet Joseph Munary', date: '2026-08-17', series: 'The 4 Arms of KFM',
      category: 'Prayer & Intercession', scripture: 'James 5:16-18',
      description: 'A deep biblical exposition on developing an unbroken communion with the Father. Learn how fervent, consistent prayer establishes kingdom reality in your home and community.',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', duration: '52 mins', downloads: 490, views: 1820, thumbnail: '/assets/im1.jpeg',
    },
    {
      title: 'Spiritual Alignment: The Power of Fasting', speaker: 'Pastor Mary Fon', date: '2026-08-10', series: 'The 4 Arms of KFM',
      category: 'Fasting & Consecration', scripture: 'Matthew 6:16-18',
      description: 'Practical biblical keys for consecrated fasting, sharpening your spiritual sensitivity, and subduing the flesh so the life of Christ flows without hindrance.',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', duration: '44 mins', downloads: 380, views: 1410, thumbnail: '/assets/im5.jpeg',
    },
    {
      title: 'Building Effective Disciples: Study of the Word', speaker: 'Prophet Joseph Munary', date: '2026-08-03', series: 'Discipleship School',
      category: 'Study of the Word', scripture: '2 Timothy 2:15, Romans 10:9',
      description: 'The foundation of kingdom discipleship starts with truth. How to meditate, rightly divide, and apply the living Word of God daily in character and conduct.',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', duration: '56 mins', downloads: 520, views: 2100, thumbnail: '/assets/im2.jpeg',
    },
    {
      title: 'Faith in Action: Compassion & Charity Outreach', speaker: 'Evangelist Paul Che', date: '2026-07-27', series: 'The 4 Arms of KFM',
      category: 'Charity & Compassion', scripture: '1 Peter 4:10, James 2:14-17',
      description: 'True religion is visiting the fatherless and the widows. Exploring how our charity arm serves the marginalized, vulnerable, and underserved with Christ’s tangible love.',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', duration: '45 mins', downloads: 295, views: 990, thumbnail: '/assets/im3.jpeg',
    },
  ];
  for (const s of sermons) await upsertBy('sermon', { title: s.title }, { ...s, status: 'published' });

  const clips = [
    { title: 'The Discipline of Midnight Prayer', speaker: 'Prophet Joseph Munary', duration: '1:45 min', topic: 'Prayer & Intercession', excerpt: 'When a believer takes their spiritual watch in prayer, supernatural atmospheres shift and strongholds collapse.', views: '4.8k', thumbnail: '/assets/im1.jpeg' },
    { title: 'Understanding the 4 Arms of Ministry', speaker: 'Prophet Joseph Munary', duration: '2:15 min', topic: 'Discipleship & Vision', excerpt: 'Prayer, fasting, study of the Word, and charity are the bedrock pillars of our spiritual life.', views: '6.2k', thumbnail: '/assets/im2.jpeg' },
    { title: 'Consecration Through Biblical Fasting', speaker: 'Pastor Mary Fon', duration: '1:50 min', topic: 'Fasting & Consecration', excerpt: 'Fasting does not change God; fasting positions your spirit to receive what heaven has already released.', views: '3.1k', thumbnail: '/assets/im5.jpeg' },
    { title: 'The Power of Living in Charity', speaker: 'Evangelist Paul Che', duration: '2:05 min', topic: 'Charity & Compassion', excerpt: 'Loving the broken and serving the vulnerable is the purest reflection of Christ’s heartbeat.', views: '5.4k', thumbnail: '/assets/im3.jpeg' },
  ];
  // Newest first on the page: create the last one first
  for (const c of [...clips].reverse()) await upsertBy('shortClip', { title: c.title }, c);

  // ── Devotionals ──
  const devotionals = [
    { title: 'The Light Has Come', author: 'Prophet Joseph Munary', date: '2026-12-25', passage: 'John 1:4-5', content: 'In Him was life, and that life was the light of all people. Whatever darkness you are facing this season, it cannot overcome the Light that came for you. Rejoice today: Christ is born.\n\nPrayer: Lord Jesus, shine in every dark place of my life and my home. Amen.', status: 'published', showOnWebsite: true },
    { title: 'Finishing the Year Strong', author: 'Pastor Mary Fon', date: '2026-12-29', passage: 'Philippians 3:13-14', content: 'Forget what is behind and press on toward the goal.', status: 'draft', showOnWebsite: false },
    { title: 'Walking in His Light', author: 'Pastor Mary Fon', date: '2026-12-23', passage: 'Psalm 119:105', content: 'God’s word is not a headlight that reveals the next 10 miles; it is a lamp unto our feet that guides our next single step. Trust Him today even when the full picture is not yet visible.', status: 'published', showOnWebsite: true },
    { title: 'The Grace for New Beginnings', author: 'Pastor Grace Bih', date: '2026-12-22', passage: 'Isaiah 43:18-19', content: 'Do not dwell on past failures or past glory. God is doing a new thing in your life today. Open your heart to His fresh grace.', status: 'published', showOnWebsite: false },
    { title: 'Overcoming Anxiety with Gratitude', author: 'Prophet Joseph Munary', date: '2026-12-21', passage: 'Philippians 4:6-7', content: 'Replace panic with prayer and worry with worship. The peace of God, which surpasses human understanding, will guard your heart and mind.', status: 'published', showOnWebsite: false },
  ];
  for (const d of devotionals) await upsertBy('devotional', { title: d.title }, d);

  // ── Announcements ──
  const announcements = [
    { title: 'Fasting & Prayer before the Crossover', message: 'Join us daily at 6:00 AM & 6:00 PM for prayer as we fast into the new year. Break your fast together at the Crossover Service on 31 December.', startDate: '2026-12-21', endDate: '2026-12-31', priority: 'High', status: 'active', showOnWebsite: true },
    { title: 'School of Spiritual Foundation', message: 'Classes hold every Sunday after the service in Training Room 2. Register at the protocol desk or online.', startDate: '2026-12-15', endDate: '2027-01-31', priority: 'Medium', status: 'active', showOnWebsite: false },
    { title: 'Sanctuary Building Pledge Drive', message: 'We are expanding our worship space. Support the sanctuary building project with a pledge or a gift.', startDate: '2026-12-01', endDate: '2027-03-31', priority: 'Medium', status: 'active', showOnWebsite: false },
    { title: 'Choir auditions in January', message: 'Do you sing or play an instrument? Choir auditions hold on Saturday 9 January at 2:00 PM in the main sanctuary.', startDate: '2027-01-02', endDate: '2027-01-09', priority: 'Low', status: 'active', showOnWebsite: false },
    { title: 'Mid-Year Fasting & Prayer', message: 'Join us daily at 6:00 AM & 6:00 PM for online prayer as we fast for spiritual growth and breakthrough.', startDate: '2026-09-01', endDate: '2026-09-07', priority: 'High', status: 'active', showOnWebsite: false },
  ];
  for (const a of announcements) await upsertBy('announcement', { title: a.title }, a);

  // ── Leadership on the About page ──
  const staff = [
    { name: 'Prophet Joseph Munary', role: 'Lead Pastor & Founder', photo: '/assets/im1.jpeg', bio: 'Prophet Joseph Munary is a dynamic preacher, visionary prophet, and teacher of the Word called to raise transformed believers who exercise kingdom influence in all spheres of life.', email: 'prophet.joseph@kfmchurch.org' },
    { name: 'Min Bessong Angela', role: 'Secretary', photo: '/assets/leaders/bessong-angela.jpg', bio: '', email: '' },
    { name: 'Mr Ngong Linus', role: 'Vice President', photo: '/assets/leaders/ngong-linus.jpg', bio: '', email: '' },
    { name: 'Mr Amumbua Collins', role: 'Treasurer', photo: '/assets/leaders/amumbua-collins.jpg', bio: '', email: '' },
    { name: 'Mr Chi Edwin', role: 'Personal Assistant (PA)', photo: '/assets/leaders/chi-edwin.jpg', bio: '', email: '' },
    { name: 'Pastor Grace Bih', role: 'Resident Pastor & Women Ministry Leader', bio: 'Pastor Grace oversees pastoral care, discipleship initiatives, and the Esther Generation Women’s Fellowship. She is passionate about worship, prayer, and family restoration.', email: 'pastor.grace@kfmchurch.org' },
    { name: 'Pastor Mary Fon', role: 'Assistant Pastor & Counseling Director', bio: 'Pastor Mary leads marital counseling, newcomer assimilation, and devotional publications. She holds a master’s degree in Christian Counseling and family ministry.', email: 'pastor.mary@kfmchurch.org' },
    { name: 'Evangelist Paul Che', role: 'Outreach & Missions Director', bio: 'Evangelist Paul coordinates community outreach, hospital evangelism, rural church planting, and youth leadership training across the region.', email: 'paul.che@kfmchurch.org' },
    { name: 'Deacon Sam Tanyi', role: 'Media & Communications Director', bio: 'Deacon Sam leads the technical, audio-visual, broadcast, and digital media teams ensuring seamless gospel reach across broadcast platforms.', email: 'sam.tanyi@kfmchurch.org' },
  ];
  for (const [i, s] of staff.entries()) await upsertBy('staffMember', { name: s.name }, { photo: '', ...s, displayOrder: i + 1, isVisible: true });

  // ── Homepage ──
  const featured = {
    isVisible: true, eyebrow: 'Into 2027', title: 'Crossover Service',
    subtitle: 'Theme: “Birthing forth a new season by travail.” Cross into 2027 in worship, prayer and thanksgiving.',
    ministers: 'Prophet Joseph Munary', date: '2026-12-31', startTime: '20:00', venue: 'Behind Gendarmerie, Mbankolo',
    address: 'Yaoundé, Cameroon', poster: '/assets/posters/crossover-2026.jpg', registerLink: `/events/${ids['Crossover Service']}`, updatedBy: 'Starting content',
  };
  await prisma.featuredEvent.upsert({ where: { key: 'main' }, create: featured, update: featured });

  const program = {
    isVisible: true, title: '30 Days Prayer Challenge', focus: 'Praying in tongues every day', leader: 'Prophet Joseph Munary',
    startDate: '2026-12-02', endDate: '2026-12-31', poster: '/assets/posters/prayer-challenge-2026.jpg',
    ctaLabel: 'Join the challenge', ctaLink: '', joinOnWhatsApp: true, updatedBy: 'Starting content',
  };
  await prisma.ongoingProgram.upsert({ where: { key: 'main' }, create: program, update: program });

  const cards = [
    { title: 'Partner with us: New Year Outreach', text: 'On 2 January 2027 we bring food, clothes and joy to orphanages and vulnerable communities. Donate, sponsor meals, give clothes and supplies, or join the outreach team.', image: '/assets/posters/new-year-outreach-2027.jpg', ctaLabel: 'How to partner', ctaLink: `/events/${ids['Partner with us: New Year Outreach']}`, isVisible: true, order: 1, kind: 'poster' },
    { title: 'Serve on a team', text: 'Media, choir, ushering, intercession — there is a place for your gifts in the house of God.', image: '/assets/im3.jpeg', ctaLabel: 'Get involved', ctaLink: '/contact', isVisible: true, order: 2, kind: 'photo' },
    { title: 'Worship & Music', text: 'The KFM choir rehearses every Saturday afternoon. Come lift up His name with us.', image: '/assets/im2.jpeg', ctaLabel: 'Join the choir', ctaLink: '/contact', isVisible: false, order: 3, kind: 'photo' },
  ];
  for (const c of cards) await upsertBy('promoCard', { title: c.title }, c);

  const live = { title: 'Sunday Main Worship Service Live', embedUrl: '', isLive: false, viewers: 1420 };
  await prisma.livestream.upsert({ where: { key: 'main' }, create: live, update: {} });

  // ── Service gallery ──
  await prisma.gallerySettings.upsert({ where: { key: 'main' }, create: {}, update: {} });
  const moments = [
    { title: 'Sunday Prophetic Worship & Altar Surge', caption: 'The Holy Ghost power fell mightily during congregational adoration and worship in the cathedral sanctuary.', mediaType: 'image', mediaUrl: '/assets/im1.jpeg', thumbnailUrl: '/assets/im1.jpeg', serviceDate: '2026-10-18', serviceType: 'Sunday Kingdom Fellowship', category: 'Worship & Altar', uploadedBy: 'Samuel Tanyi (Media Team)', isPermanent: false, likesCount: 68, viewsCount: 312 },
    { title: 'Capturing the Power: Service Breakthrough Moment', caption: 'Spiritual breakthrough captured live in the congregation during prophetic ministration and thanksgiving celebration.', mediaType: 'video', mediaUrl: '/assets/service-clip.mp4', thumbnailUrl: '/assets/im2.jpeg', duration: '0:42', serviceDate: '2026-10-18', serviceType: 'Sunday Kingdom Fellowship', category: 'Capturing Moments', uploadedBy: 'Samuel Tanyi (Media Team)', isPermanent: false, likesCount: 94, viewsCount: 540 },
    { title: 'Consecrated Watchmen & Prayer Altar', caption: 'Intercessors lifting their voices in deep alignment with heaven before the throne of grace.', mediaType: 'image', mediaUrl: '/assets/im2.jpeg', thumbnailUrl: '/assets/im2.jpeg', serviceDate: '2026-10-16', serviceType: 'Friday Online Bible Study', category: 'Prayer Altar', uploadedBy: 'John Ewane (Media Assistant)', isPermanent: false, likesCount: 45, viewsCount: 198 },
    { title: 'Study of the Word & Discipleship Impartation', caption: 'Prophet Joseph Munary unpacking the mysteries of Kingdom Destiny and walking in supernatural faith.', mediaType: 'image', mediaUrl: '/assets/im3.jpeg', thumbnailUrl: '/assets/im3.jpeg', serviceDate: '2026-10-14', serviceType: 'Wednesday School of the Spirit', category: 'Study of the Word', uploadedBy: 'Samuel Tanyi (Media Team)', isPermanent: true, likesCount: 82, viewsCount: 410 },
    { title: 'Altar Call & Young Disciples Consecration', caption: 'Believers taking their steps of faith into the Discipleship Pathway and dedicating their hearts.', mediaType: 'image', mediaUrl: '/assets/im4.jpeg', thumbnailUrl: '/assets/im4.jpeg', serviceDate: '2026-10-11', serviceType: 'Sunday Kingdom Fellowship', category: 'Worship & Altar', uploadedBy: 'Samuel Tanyi (Media Team)', isPermanent: false, likesCount: 57, viewsCount: 280 },
    { title: 'Sanctuary Choir Praise & High Exaltation', caption: 'Voices joined as one in high spiritual praise, igniting great joy and reverence throughout the auditorium.', mediaType: 'image', mediaUrl: '/assets/im5.jpeg', thumbnailUrl: '/assets/im5.jpeg', serviceDate: '2026-10-11', serviceType: 'Sunday Kingdom Fellowship', category: 'Capturing Moments', uploadedBy: 'John Ewane (Media Assistant)', isPermanent: false, likesCount: 63, viewsCount: 345 },
    { title: 'Compassion & Charity Outreach Moment', caption: 'Demonstrating Christ’s love tangibly by blessing widows, orphans, and families in the community.', mediaType: 'image', mediaUrl: '/assets/im6.jpeg', thumbnailUrl: '/assets/im6.jpeg', serviceDate: '2026-10-08', serviceType: 'Charity & Compassion Mission', category: 'Charity & Outreaches', uploadedBy: 'Samuel Tanyi (Media Team)', isPermanent: true, likesCount: 110, viewsCount: 620 },
    { title: 'Fellowship & Warm Welcome in the Foyer', caption: 'Saints rejoicing and embracing first-time visitors after a transforming encounter in God’s presence.', mediaType: 'image', mediaUrl: '/assets/im7.jpeg', thumbnailUrl: '/assets/im7.jpeg', serviceDate: '2026-10-04', serviceType: 'Sunday Kingdom Fellowship', category: 'Capturing Moments', uploadedBy: 'John Ewane (Media Assistant)', isPermanent: false, likesCount: 49, viewsCount: 220 },
    { title: 'September Thanksgiving & Fruitfulness Praise', caption: 'Previous month Sunday service capture preserved in archive, now past standard 30-day window.', mediaType: 'image', mediaUrl: '/assets/im1.jpeg', thumbnailUrl: '/assets/im1.jpeg', serviceDate: '2026-09-08', serviceType: 'Sunday Kingdom Fellowship', category: 'Worship & Altar', uploadedBy: 'Samuel Tanyi (Media Team)', isPermanent: false, likesCount: 28, viewsCount: 142 },
  ];
  for (const m of moments) await upsertBy('galleryMoment', { title: m.title }, { ...m, expiresInDays: m.isPermanent ? null : 30 });

  const counts = {};
  for (const m of CONTENT) counts[m] = await prisma[m].count();
  console.log('Content in the database:', counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
