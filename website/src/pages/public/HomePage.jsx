import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SermonCard } from '../../components/public/SermonCard';
import { EventCard } from '../../components/public/EventCard';
import { Modal } from '../../components/common/Modal';
import { getHeroImages } from '../../utils/getHeroImages';
import pastorPhoto from '../../assets/logo.jpeg';

export const HomePage = () => {
  const { sermons, events, livestream, registerForEvent, submitConnectCard, showToast } = useApp();
  const heroImages = getHeroImages();

  // Automatic Background Slideshow with touch swipe
  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);

  // Modals
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [welcomeModalOpen, setWelcomeModalOpen] = useState(false);
  const [regForm, setRegForm] = useState({ name: '', email: '', phone: '', tickets: 1 });
  const [quickConnectForm, setQuickConnectForm] = useState({ name: '', email: '', phone: '', note: '' });
  const [connectSubmitted, setConnectSubmitted] = useState(false);

  useEffect(() => {
    if (heroImages.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroImages.length);
    }, 5500);

    return () => clearInterval(interval);
  }, [heroImages.length]);

  const handleTouchStart = (e) => {
    setTouchStartX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (diff > 45) {
      setCurrentSlide(prev => (prev + 1) % heroImages.length);
    } else if (diff < -45) {
      setCurrentSlide(prev => (prev - 1 + heroImages.length) % heroImages.length);
    }
    setTouchStartX(null);
  };

  const latestSermons = sermons.filter(s => s.status === 'published').slice(0, 3);
  const upcomingEvents = events.filter(e => e.status === 'published').slice(0, 2);

  const handleRegistrationSubmit = (e) => {
    e.preventDefault();
    if (!selectedEvent) return;
    registerForEvent(selectedEvent.id, {
      ...regForm,
      eventTitle: selectedEvent.title
    });
    if (showToast) {
      showToast('Registration submitted successfully!', 'success');
    }
    setSelectedEvent(null);
    setRegForm({ name: '', email: '', phone: '', tickets: 1 });
  };

  const handleQuickConnectSubmit = (e) => {
    e.preventDefault();
    submitConnectCard(quickConnectForm);
    setConnectSubmitted(true);
    setTimeout(() => {
      setWelcomeModalOpen(false);
      setConnectSubmitted(false);
      setQuickConnectForm({ name: '', email: '', phone: '', note: '' });
    }, 2000);
  };

  const quickExperienceCards = [
    {
      title: 'About Us',
      blurb: 'Who we are, what to expect, and our heart for Jesus',
      buttonText: 'Who We Are',
      link: '/about',
      isNew: true,
      icon: 'church'
    },
    {
      title: 'Weekend Services',
      blurb: 'Sundays at 8:00 AM & 10:30 AM WAT in Yaounde',
      buttonText: 'Times & Location',
      link: '#service-times',
      icon: 'schedule'
    },
    {
      title: 'Discipleship Track',
      blurb: 'Grow in prayer, fasting, the Word, and charity',
      buttonText: 'Explore Pathway',
      link: '/discipleship',
      icon: 'school'
    },
    {
      title: 'Audio Sermons',
      blurb: 'Stream and download deep MP3 teachings',
      buttonText: 'Listen Now',
      link: '/sermons',
      icon: 'headphones'
    }
  ];

  return (
    <div className="bg-slate-50 min-h-screen space-y-16 sm:space-y-24 pb-20 font-sans">
      
      {/* 1. IMMERSIVE FULL-BLEED BACKGROUND HERO (Modeled after Mariners Church) */}
      <section
        className="relative min-h-[78vh] sm:min-h-[85vh] flex flex-col justify-between overflow-hidden bg-kfm-navy text-white select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Dynamic Background Image Slideshow with Crossfade */}
        <div className="absolute inset-0 z-0">
          {heroImages.map((img, idx) => (
            <div
              key={`hero-bg-${idx}`}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                idx === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
              }`}
            >
              <img
                src={img}
                alt={`KFM Sanctuary Atmosphere ${idx + 1}`}
                className="w-full h-full object-cover object-[center_35%] filter brightness-[0.72]"
              />
            </div>
          ))}

          {/* Deep Cinematic Vignette & Gradient Overlay for Contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-kfm-navy via-kfm-navy/60 to-black/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-kfm-navy/75 via-transparent to-kfm-navy/75" />
        </div>

        {/* Central Welcoming Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-12 text-center my-auto space-y-5">
          {/* Welcoming Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-sky-200 text-xs sm:text-sm font-extrabold shadow-lg">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="material-symbols-outlined text-sm sm:text-base text-sky-300">church</span>
            <span>Kingdom Fellowship Ministry Global</span>
            <span className="hidden sm:inline text-white/40">•</span>
            <span className="hidden sm:inline text-white font-black">Yaounde, Cameroon</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-serif leading-[1.15] drop-shadow-md">
            Inspiring people to know Jesus by{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-white to-blue-200">
              experience.
            </span>
          </h1>

          {/* Warm Subtitle */}
          <p className="text-sm sm:text-lg text-slate-200 max-w-2xl mx-auto font-medium leading-relaxed drop-shadow">
            A welcoming, Christ-centered community walking together in prayer, biblical truth, and authentic love. Whether you’re exploring faith or looking for a home, you belong here.
          </p>

          {/* Primary Call to Action Buttons */}
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md sm:max-w-none mx-auto">
            <Link
              to="/about"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-black text-sm sm:text-base shadow-xl shadow-red-900/30 active:scale-95 transition-all flex items-center justify-center gap-2 touch-target"
            >
              <span className="material-symbols-outlined text-xl">church</span>
              <span>About Us • Who We Are</span>
            </Link>

            <a
              href="#service-times"
              className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-blue-600/85 hover:bg-blue-600 text-white border border-blue-400/40 backdrop-blur-md font-extrabold text-sm sm:text-base shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 touch-target"
            >
              <span className="material-symbols-outlined text-xl text-sky-200">schedule</span>
              <span>Plan a Visit</span>
            </a>

            <Link
              to="/sermons"
              className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-kfm-navy/85 hover:bg-kfm-navy text-white border border-white/25 backdrop-blur-md font-bold text-sm sm:text-base shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 touch-target"
            >
              <span className="material-symbols-outlined text-xl text-sky-300">headphones</span>
              <span>Audio Teachings</span>
            </Link>
          </div>
        </div>

        {/* Minimal Slideshow Indicator Dots */}
        <div className="relative z-10 pb-6 flex justify-center items-center gap-2">
          {heroImages.map((_, idx) => (
            <button
              key={`hero-dot-${idx}`}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentSlide
                  ? 'w-7 bg-white shadow-lg'
                  : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* 2. "WAYS TO EXPERIENCE KFM" FLOATING CARDS (Direct Mariners Inspiration) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-14 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickExperienceCards.map((card, idx) => (
            <div
              key={idx}
              className={`rounded-3xl p-5 sm:p-6 transition-all duration-300 shadow-lg hover:shadow-xl flex flex-col justify-between border ${
                card.isNew
                  ? 'bg-gradient-to-br from-red-50/90 to-white border-red-200/90 text-slate-900 ring-2 ring-red-500/25'
                  : 'bg-white border-slate-200/90 hover:border-blue-300 text-slate-900'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                      card.isNew
                        ? 'bg-red-600 text-white font-black shadow-sm'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    <span className="material-symbols-outlined text-2xl">{card.icon}</span>
                  </div>
                  {card.isNew && (
                    <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase tracking-wider">
                      Start Here
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-black text-base sm:text-lg text-slate-900">{card.title}</h3>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed mt-1">
                    {card.blurb}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-2 border-t border-slate-100">
                {card.link.startsWith('#') ? (
                  <a
                    href={card.link}
                    className="inline-flex items-center gap-1.5 text-xs font-black text-blue-700 hover:text-blue-900 transition-colors"
                  >
                    <span>{card.buttonText}</span>
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </a>
                ) : (
                  <Link
                    to={card.link}
                    className="inline-flex items-center gap-1.5 text-xs font-black text-blue-700 hover:text-blue-900 transition-colors"
                  >
                    <span>{card.buttonText}</span>
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. WELCOME HOME / WHO WE ARE SECTION (Simple, Warm, Human) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Sanctuary Visual Highlight */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-md aspect-[4/3] bg-slate-900">
              <img
                src={heroImages[1] || heroImages[0] || pastorPhoto}
                alt="Worship at Kingdom Fellowship"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="px-3 py-1 rounded-full bg-blue-700 text-white text-[10px] font-black uppercase tracking-wider inline-block mb-1">
                  Sanctuary Family
                </span>
                <p className="text-sm font-bold leading-tight">Every service is a holy encounter</p>
              </div>
            </div>
          </div>

          {/* Right Column: Welcoming Pastoral Note */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-blue-700">
                A PLACE YOU CAN CALL HOME
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                Welcome to Kingdom Fellowship Ministry Global
              </h2>
            </div>

            <p className="text-xs sm:text-base text-slate-600 leading-relaxed font-medium">
              We know that finding a church home or stepping into a new place can bring questions. At Kingdom Fellowship, we believe faith is not just a Sunday ritual — it is <strong>knowing Jesus by personal experience</strong>.
            </p>

            <blockquote className="border-l-4 border-red-600 pl-4 py-1 italic text-slate-700 text-xs sm:text-sm font-semibold bg-slate-50 rounded-r-xl">
              "You are not here by accident. God has an extraordinary purpose for your life, and our prayer is that you encounter His unfailing love and power every time we gather."
              <span className="block not-italic text-xs font-black text-slate-900 mt-2">
                — Prophet Joseph Munary, Lead Pastor
              </span>
            </blockquote>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/about"
                className="px-6 py-3 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-xs sm:text-sm shadow-md active:scale-95 transition-all flex items-center gap-2"
              >
                <span>What to Expect as a Newcomer</span>
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </Link>

              <Link
                to="/about"
                className="px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm transition-all"
              >
                Our Vision & By-Laws
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 4. SERVICE TIMES & LOCATION CARD (Clean & Crystal Clear) */}
      <section id="service-times" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-kfm-navy via-kfm-navy-mid to-blue-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-6 border border-blue-800/40">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-sky-400">JOIN US THIS WEEK</span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Worship Gathering Times & Sanctuary
              </h2>
            </div>
            {livestream?.isLive ? (
              <a
                href={livestream.embedUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md animate-pulse"
              >
                <span className="w-2 h-2 rounded-full bg-white" />
                <span>Service Is Live Now</span>
              </a>
            ) : (
              <Link
                to="/sermons"
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm">sensors</span>
                <span>Online Broadcast Sanctuary</span>
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-sky-400 text-xs font-extrabold uppercase">
                <span className="material-symbols-outlined text-base">sunny</span>
                <span>Sunday Worship Celebration</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">08:00 AM & 10:30 AM WAT</p>
              <p className="text-xs sm:text-sm text-slate-300 font-medium">
                High praise, choral adoration, apostolic Word exposition, and miracle ministry.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-sky-400 text-xs font-extrabold uppercase">
                <span className="material-symbols-outlined text-base">local_fire_department</span>
                <span>Wednesday Intercession & Word</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">06:00 PM – 08:00 PM WAT</p>
              <p className="text-xs sm:text-sm text-slate-300 font-medium">
                Deep intercessory prayer altar and practical biblical exegesis.
              </p>
            </div>
          </div>

          <div className="bg-white/10 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-xl">location_on</span>
              </div>
              <div>
                <p className="font-black text-sm text-white">KFM Cathedral Main Sanctuary, Yaounde</p>
                <p className="text-xs text-slate-300">Yaounde, Centre Region, Cameroon</p>
              </div>
            </div>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5 flex-shrink-0"
            >
              <span className="material-symbols-outlined text-sm">directions</span>
              <span>Directions & Contact</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. RECENT TEACHINGS (Clean 3-Card Grid with Direct Audio MP3) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-blue-700">STUDY OF THE WORD</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              Recent Teachings & MP3 Downloads
            </h2>
            <p className="text-xs text-slate-600 font-medium">
              Listen to life-changing sermons for your spiritual growth.
            </p>
          </div>
          <Link
            to="/sermons"
            className="px-4 py-2 rounded-full bg-white hover:bg-slate-100 text-blue-700 font-bold text-xs border border-slate-200 transition-colors flex items-center gap-1"
          >
            <span>Browse Full Audio Library</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestSermons.map(sermon => (
            <SermonCard key={sermon.id} sermon={sermon} />
          ))}
        </div>
      </section>

      {/* 6. UPCOMING GATHERINGS & EVENTS (Simple, Uncrowded) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-blue-700">FELLOWSHIP & CONFERENCES</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              Upcoming Gatherings
            </h2>
            <p className="text-xs text-slate-600 font-medium">Join us in fellowship and special events.</p>
          </div>
          <Link
            to="/events"
            className="px-4 py-2 rounded-full bg-white hover:bg-slate-100 text-blue-700 font-bold text-xs border border-slate-200 transition-colors flex items-center gap-1"
          >
            <span>View All Events</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>

        <div className="space-y-4">
          {upcomingEvents.map(event => (
            <EventCard
              key={event.id}
              event={event}
              onRegisterClick={(evt) => setSelectedEvent(evt)}
            />
          ))}
        </div>
      </section>

      {/* 7. WARM WELCOMING CALL TO ACTION (Connect Card for Newcomers) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-kfm-navy via-blue-900 to-blue-700 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 border border-blue-700/40">
          <div className="space-y-2 text-center lg:text-left max-w-xl">
            <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-sky-200 text-xs font-black uppercase tracking-wider inline-block">
              New Here?
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">We’d Love to Meet You!</h2>
            <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed">
              Fill out a simple Connect Card and let us know you visited. Our welcoming team and pastors would love to pray for you and say hello!
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 flex-shrink-0">
            <Link
              to="/about"
              className="px-7 py-3.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-black text-sm shadow-xl shadow-red-950/30 active:scale-95 transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">church</span>
              <span>About Us & What to Expect</span>
            </Link>
            <button
              onClick={() => setWelcomeModalOpen(true)}
              className="px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-sm transition-all"
            >
              Quick Connect Card
            </button>
          </div>
        </div>
      </section>

      {/* MODAL 1: EVENT REGISTRATION (100% Scrollable on Mobile) */}
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title={`Register: ${selectedEvent?.title}`}
      >
        <form onSubmit={handleRegistrationSubmit} className="space-y-4 text-xs font-semibold pb-8">
          <div className="p-3 bg-blue-50/70 rounded-2xl border border-blue-100 flex items-center gap-3">
            <span className="material-symbols-outlined text-blue-700 text-xl">event</span>
            <div className="min-w-0">
              <p className="font-black text-slate-900 text-xs truncate">{selectedEvent?.title}</p>
              <p className="text-[11px] text-slate-600 font-medium">
                {selectedEvent?.date} • {selectedEvent?.time} ({selectedEvent?.location})
              </p>
            </div>
          </div>

          <div>
            <label className="block text-slate-800 mb-1.5 font-bold">Full Name *</label>
            <input
              type="text"
              required
              value={regForm.name}
              onChange={e => setRegForm({ ...regForm, name: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium focus:ring-2 focus:ring-blue-700 outline-none"
              placeholder="e.g. Marie Claire"
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1.5 font-bold">Email Address *</label>
            <input
              type="email"
              required
              value={regForm.email}
              onChange={e => setRegForm({ ...regForm, email: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium focus:ring-2 focus:ring-blue-700 outline-none"
              placeholder="marie@example.com"
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1.5 font-bold">Phone Number (WhatsApp) *</label>
            <input
              type="tel"
              required
              value={regForm.phone}
              onChange={e => setRegForm({ ...regForm, phone: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium focus:ring-2 focus:ring-blue-700 outline-none"
              placeholder="+237 6xx xxx xxx"
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1.5 font-bold">Number of Attendees / Seats</label>
            <input
              type="number"
              min="1"
              max="10"
              value={regForm.tickets}
              onChange={e => setRegForm({ ...regForm, tickets: parseInt(e.target.value) || 1 })}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-bold focus:ring-2 focus:ring-blue-700 outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-black text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 mt-2 touch-target"
          >
            <span className="material-symbols-outlined text-base">check</span>
            Confirm Event Registration
          </button>
        </form>
      </Modal>

      {/* MODAL 2: QUICK NEWCOMER CONNECT CARD (100% Scrollable on Mobile) */}
      <Modal
        isOpen={welcomeModalOpen}
        onClose={() => setWelcomeModalOpen(false)}
        title="Welcome to KFM • Connect With Us"
      >
        {connectSubmitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">check_circle</span>
            </div>
            <h4 className="text-lg font-black text-slate-900">Thank You for Connecting!</h4>
            <p className="text-xs text-slate-600 font-medium max-w-xs mx-auto">
              Our pastoral team is praying for you and looks forward to welcoming you in sanctuary.
            </p>
          </div>
        ) : (
          <form onSubmit={handleQuickConnectSubmit} className="space-y-4 text-xs font-semibold pb-8">
            <div className="p-3 bg-blue-50 rounded-2xl border border-blue-200 flex items-center gap-3">
              <span className="material-symbols-outlined text-blue-700 text-xl">waving_hand</span>
              <p className="text-xs text-blue-900 font-medium">
                We’re honored to have you! Let us know how we can pray for you or help you feel at home.
              </p>
            </div>

            <div>
              <label className="block text-slate-800 mb-1.5 font-bold">Your Name *</label>
              <input
                type="text"
                required
                value={quickConnectForm.name}
                onChange={e => setQuickConnectForm({ ...quickConnectForm, name: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium focus:ring-2 focus:ring-blue-700 outline-none"
                placeholder="e.g. John Doe"
              />
            </div>

            <div>
              <label className="block text-slate-800 mb-1.5 font-bold">Email Address *</label>
              <input
                type="email"
                required
                value={quickConnectForm.email}
                onChange={e => setQuickConnectForm({ ...quickConnectForm, email: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium focus:ring-2 focus:ring-blue-700 outline-none"
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label className="block text-slate-800 mb-1.5 font-bold">Phone Number / WhatsApp *</label>
              <input
                type="tel"
                required
                value={quickConnectForm.phone}
                onChange={e => setQuickConnectForm({ ...quickConnectForm, phone: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium focus:ring-2 focus:ring-blue-700 outline-none"
                placeholder="+237 6xx xxx xxx"
              />
            </div>

            <div>
              <label className="block text-slate-800 mb-1.5 font-bold">Message or Prayer Request (Optional)</label>
              <textarea
                rows="3"
                value={quickConnectForm.note}
                onChange={e => setQuickConnectForm({ ...quickConnectForm, note: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium focus:ring-2 focus:ring-blue-700 outline-none"
                placeholder="How can we pray for you?"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-black text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 mt-2 touch-target"
            >
              <span className="material-symbols-outlined text-base">send</span>
              Submit Connect Card
            </button>
          </form>
        )}
      </Modal>

    </div>
  );
};
