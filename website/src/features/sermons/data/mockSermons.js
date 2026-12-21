// Placeholder sermons until Supabase is connected. Thumbnails use the church's own photos.
import im1 from '@/assets/im1.jpeg';
import im2 from '@/assets/im2.jpeg';
import im3 from '@/assets/im3.jpeg';
import im5 from '@/assets/im5.jpeg';
import im6 from '@/assets/im6.jpeg';

// Short Video Excerpts (Clips containing direct link to the full YouTube message)
export const initialShortVideos = [
  {
    id: 'clip-1',
    title: 'The Discipline of Midnight Prayer',
    speaker: 'Prophet Joseph Munary',
    duration: '1:45 min',
    topic: 'Prayer & Intercession',
    excerpt: 'When a believer takes their spiritual watch in prayer, supernatural atmospheres shift and strongholds collapse.',
    youtubeFullUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    views: '4.8k',
    thumbnail: im1
  },
  {
    id: 'clip-2',
    title: 'Understanding the 4 Arms of Ministry',
    speaker: 'Prophet Joseph Munary',
    duration: '2:15 min',
    topic: 'Discipleship & Vision',
    excerpt: 'Prayer, fasting, study of the Word, and charity are the bedrock pillars of our spiritual life.',
    youtubeFullUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    views: '6.2k',
    thumbnail: im2
  },
  {
    id: 'clip-3',
    title: 'Consecration Through Biblical Fasting',
    speaker: 'Pastor Mary Fon',
    duration: '1:50 min',
    topic: 'Fasting & Consecration',
    excerpt: 'Fasting does not change God; fasting positions your spirit to receive what heaven has already released.',
    youtubeFullUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    views: '3.1k',
    thumbnail: im5
  },
  {
    id: 'clip-4',
    title: 'The Power of Living in Charity',
    speaker: 'Evangelist Paul Che',
    duration: '2:05 min',
    topic: 'Charity & Compassion',
    excerpt: 'Loving the broken and serving the vulnerable is the purest reflection of Christ’s heartbeat.',
    youtubeFullUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    views: '5.4k',
    thumbnail: im3
  }
];

// Audio Sermons & In-Depth Teachings
export const initialSermons = [
  {
    id: 'sermon-1',
    title: 'Walking in Divine Purpose & Spiritual Sonship',
    speaker: 'Prophet Joseph Munary',
    date: '2026-08-24',
    series: 'Kingdom Destiny',
    category: 'Study of the Word',
    scripture: 'Jeremiah 29:11-13',
    description: 'Discover God’s blueprint for your life and step into your ordained destiny with boldness and spiritual authority. Unpacks how to discern God’s voice in seasons of transition.',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '48 mins',
    downloads: 342,
    views: 1250,
    status: 'published',
    thumbnail: im6
  },
  {
    id: 'sermon-2',
    title: 'The Mysteries of Prevailing Prayer',
    speaker: 'Prophet Joseph Munary',
    date: '2026-08-17',
    series: 'The 4 Arms of KFM',
    category: 'Prayer & Intercession',
    scripture: 'James 5:16-18',
    description: 'A deep biblical exposition on developing an unbroken communion with the Father. Learn how fervent, consistent prayer establishes kingdom reality in your home and community.',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '52 mins',
    downloads: 490,
    views: 1820,
    status: 'published',
    thumbnail: im1
  },
  {
    id: 'sermon-3',
    title: 'Spiritual Alignment: The Power of Fasting',
    speaker: 'Pastor Mary Fon',
    date: '2026-08-10',
    series: 'The 4 Arms of KFM',
    category: 'Fasting & Consecration',
    scripture: 'Matthew 6:16-18',
    description: 'Practical biblical keys for consecrated fasting, sharpening your spiritual sensitivity, and subduing the flesh so the life of Christ flows without hindrance.',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '44 mins',
    downloads: 380,
    views: 1410,
    status: 'published',
    thumbnail: im5
  },
  {
    id: 'sermon-4',
    title: 'Building Effective Disciples: Study of the Word',
    speaker: 'Prophet Joseph Munary',
    date: '2026-08-03',
    series: 'Discipleship School',
    category: 'Study of the Word',
    scripture: '2 Timothy 2:15, Romans 10:9',
    description: 'The foundation of kingdom discipleship starts with truth. How to meditate, rightly divide, and apply the living Word of God daily in character and conduct.',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '56 mins',
    downloads: 520,
    views: 2100,
    status: 'published',
    thumbnail: im2
  },
  {
    id: 'sermon-5',
    title: 'Faith in Action: Compassion & Charity Outreach',
    speaker: 'Evangelist Paul Che',
    date: '2026-07-27',
    series: 'The 4 Arms of KFM',
    category: 'Charity & Compassion',
    scripture: '1 Peter 4:10, James 2:14-17',
    description: 'True religion is visiting the fatherless and the widows. Exploring how our charity arm serves the marginalized, vulnerable, and underserved with Christ’s tangible love.',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '45 mins',
    downloads: 295,
    views: 990,
    status: 'published',
    thumbnail: im3
  }
];
