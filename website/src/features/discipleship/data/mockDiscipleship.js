// The 4 Arms of Kingdom Fellowship Ministry Global (from Official Constitution & By-Laws)
export const MINISTRY_ARMS = [
  {
    id: 'arm-prayer',
    title: 'Prayer',
    subtitle: 'Intercession & Communion with the Divine',
    scripture: '1 Thessalonians 5:17, James 5:16',
    description: 'Nurturing a profound relationship with God. Creating a sacred space where believers experience deep spiritual communion, intercede for nations, and establish divine atmosphere through personal and collective prayer.',
    icon: 'record_voice_over',
    color: 'from-blue-600 to-blue-800',
    schedule: 'Daily Morning Watch (05:00 AM) & Friday Fire Vigil (22:00 PM)'
  },
  {
    id: 'arm-fasting',
    title: 'Fasting',
    subtitle: 'Consecration & Spiritual Discipline',
    scripture: 'Matthew 6:16-18, Ezra 8:21',
    description: 'Biblical consecration that subdues the flesh and sharpens spiritual discernment. We practice regular communal and personal fasting to seek God’s face, break spiritual blockades, and align with heaven.',
    icon: 'hourglass_empty',
    color: 'from-kfm-navy to-blue-700',
    schedule: 'Weekly Wednesday Consecration Fast & Monthly 3-Day Solemn Assembly'
  },
  {
    id: 'arm-word',
    title: 'Study of the Word',
    subtitle: 'Truth, Doctrine & Character Transformation',
    scripture: '2 Timothy 2:15, Romans 10:9, 17',
    description: 'Empowering disciples through sound doctrinal exposition, reflection, and contemplation. Teaching believers how to rightly divide the Word of God, build faith, and live out Christian values in daily life.',
    icon: 'menu_book',
    color: 'from-sky-500 to-blue-700',
    schedule: 'Wednesday Word Exegesis (18:00 PM) & Sunday Discipleship Class'
  },
  {
    id: 'arm-charity',
    title: 'Charity',
    subtitle: 'Compassionate Outreach & Social Impact',
    scripture: '1 Peter 4:10, James 1:27, Matthew 25:35-40',
    description: 'Rooted in compassion and love for humanity. We actively engage in outreach to meet the physical, emotional, and spiritual needs of the vulnerable, marginalized, and underserved in our communities.',
    icon: 'volunteer_activism',
    color: 'from-red-500 to-red-700',
    schedule: 'Monthly Community Clean-up, Hospital Visits, and Orphanage Support'
  }
];

// Discipleship Growth Pathway Stages (from By-Laws: Romans 10:9 -> 1 Peter 4:10)
export const DISCIPLESHIP_STAGES = [
  {
    step: '01',
    stage: 'Confession & Salvation',
    reference: 'Romans 10:9',
    summary: 'The foundational step: confessing Jesus Christ as personal Lord and Savior and being established in grace and assurance of eternal life.'
  },
  {
    step: '02',
    stage: 'Spiritual Growth & Enrichment',
    reference: 'Ephesians 4:11-12',
    summary: 'Consistent engagement with the 4 Arms of Ministry (Prayer, Fasting, Word study, Charity) to build spiritual stamina and personal fellowship with God.'
  },
  {
    step: '03',
    stage: 'Holistic Character & Community Fellowship',
    reference: 'Galatians 5:22-23',
    summary: 'Intertwining spiritual well-being with emotional and mental maturity. Learning to walk in integrity, humility, forgiveness, and active fellowship.'
  },
  {
    step: '04',
    stage: 'Transformative Leadership & Kingdom Service',
    reference: '1 Peter 4:10',
    summary: 'Deploying your unique spiritual gifts and talents to serve in church committees (Intercession, Worship, Ushers, Social) and effect positive change globally.'
  }
];

export const initialDisciples = [
  {
    id: 'disc-1',
    name: 'Grace Mbi',
    email: 'grace.m@example.com',
    phone: '+237 671 223 344',
    currentStage: 'Stage 2: Spiritual Growth (Ephesians 4:11-12)',
    armInterest: 'Study of the Word & Prayer',
    background: 'Believer growing in prayer and biblical foundations',
    enrolledDate: '2026-08-15',
    status: 'Active'
  },
  {
    id: 'disc-2',
    name: 'Christian Ngole',
    email: 'c.ngole@example.com',
    phone: '+237 699 556 677',
    currentStage: 'Stage 4: Transformative Leadership (1 Peter 4:10)',
    armInterest: 'Charity & Intercession',
    background: 'Active ministry servant leader',
    enrolledDate: '2026-07-02',
    status: 'Active'
  }
];
