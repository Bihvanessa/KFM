import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { getHeroImages } from '../../utils/getHeroImages';

export const ImNewPage = () => {
  const { showToast } = useApp();
  const heroImages = getHeroImages();
  const heroBg = heroImages[0] || '/assets/im1.jpeg';

  const [connectForm, setConnectForm] = useState({
    name: '',
    email: '',
    phone: '',
    guestStatus: 'First time visitor',
    heardFrom: 'Friend or Family',
    prayerRequest: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (showToast) {
      showToast('Welcome to KFM! Your Connect Card has been received.', 'success');
    }
  };

  const expectations = [
    {
      icon: 'diversity_1',
      title: 'A Warm Family Welcome',
      desc: 'From the front door to the sanctuary, our friendly ushers and community are here to help you feel at home without any pressure.'
    },
    {
      icon: 'graphic_eq',
      title: 'Vibrant Worship & Praise',
      desc: 'Experience consecrated, uplifting worship led by our choir, focusing on entering God’s presence with joy and reverence.'
    },
    {
      icon: 'menu_book',
      title: 'Life-Transforming Word',
      desc: 'Practical, Bible-grounded teachings that reveal Christ and equip you for victory in your everyday life and family.'
    },
    {
      icon: 'checkroom',
      title: 'Come As You Are',
      desc: 'No dress codes or formal barriers. Whether you feel comfortable in casual clothes or Sunday best, you belong here.'
    }
  ];

  const serviceTimes = [
    {
      day: 'Sunday Worship Celebration',
      time: '08:00 AM & 10:30 AM WAT',
      type: 'Two inspiring services with worship, miracle ministry, and the Word.'
    },
    {
      day: 'Wednesday Intercession & Word',
      time: '06:00 PM – 08:00 PM WAT',
      type: 'Midweek prayer altar and deep verse-by-verse scriptural discipleship.'
    },
    {
      day: 'Online Global Broadcast',
      time: 'Every Sunday Live on YouTube',
      type: 'Stream live with our worldwide family if you are joining from abroad.'
    }
  ];

  return (
    <div className="bg-slate-50 min-h-screen pb-24 font-sans">
      
      {/* 1. IMMERSIVE HERO BANNER */}
      <section className="relative min-h-[50vh] sm:min-h-[55vh] flex items-center justify-center text-white overflow-hidden bg-kfm-navy">
        <div className="absolute inset-0 z-0">
          <img
            src={heroBg}
            alt="KFM Cathedral Sanctuary"
            className="w-full h-full object-cover object-center scale-105 filter brightness-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-kfm-navy via-kfm-navy/70 to-kfm-navy/40" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-600/30 border border-blue-400/40 text-sky-200 text-xs sm:text-sm font-extrabold backdrop-blur-md">
            <span className="material-symbols-outlined text-sm">waving_hand</span>
            <span>Welcome to Kingdom Fellowship</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-serif leading-tight">
            We’re So Glad You’re Here
          </h1>

          <p className="text-sm sm:text-lg text-slate-200 max-w-2xl mx-auto font-medium leading-relaxed">
            No matter where you are in your journey of faith, you are welcome in our church family. Here is what to expect and how to get connected.
          </p>

          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#connect-card"
              className="px-6 py-3 rounded-full bg-red-600 hover:bg-red-500 text-white font-black text-sm shadow-xl active:scale-95 transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">mail</span>
              <span>Fill a Connect Card</span>
            </a>
            <a
              href="#service-times"
              className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/30 backdrop-blur-md font-bold text-sm shadow-sm active:scale-95 transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">schedule</span>
              <span>Service Times & Location</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. WHO WE ARE INTRODUCTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200/80 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-blue-700">OUR HEART & VISION</span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Knowing Jesus by Experience
            </h2>
            <p className="text-sm text-slate-600 font-medium leading-relaxed">
              Kingdom Fellowship Ministry Global is an apostolic, Christ-centered community led by <strong>Prophet Joseph Munary</strong>. We are committed to building authentic disciples through personal encounters with Jesus Christ, fervent prayer, deep biblical study, and compassionate charity.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-2xl block mb-1">🕊️</span>
              <p className="font-black text-xs sm:text-sm text-slate-900">Prayer</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium">Unbroken fellowship</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-2xl block mb-1">⏳</span>
              <p className="font-black text-xs sm:text-sm text-slate-900">Fasting</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium">Spiritual alignment</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-2xl block mb-1">📖</span>
              <p className="font-black text-xs sm:text-sm text-slate-900">The Word</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium">Truth that transforms</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-2xl block mb-1">❤️</span>
              <p className="font-black text-xs sm:text-sm text-slate-900">Charity</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium">Love in action</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHAT TO EXPECT */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-black uppercase tracking-widest text-blue-700">YOUR FIRST VISIT</span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            What Can You Expect?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Walking into a new church can feel intimidating. Here is what a typical Sunday looks like:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {expectations.map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-2xl">{item.icon}</span>
              </div>
              <div className="space-y-1">
                <h3 className="font-black text-base text-slate-900">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. SERVICE TIMES & LOCATION */}
      <section id="service-times" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 space-y-6">
        <div className="bg-gradient-to-br from-kfm-navy to-kfm-navy-mid rounded-3xl p-6 sm:p-10 text-white shadow-xl space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="text-xs font-black text-sky-400 uppercase tracking-widest">WHEN & WHERE</span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">Our Weekly Gathering Times</h2>
            </div>
            <Link
              to="/events"
              className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 flex items-center gap-1.5 transition-all"
            >
              <span className="material-symbols-outlined text-sm">calendar_month</span>
              <span>View Full Calendar</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {serviceTimes.map((service, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-2">
                <p className="font-bold text-xs text-sky-300">{service.day}</p>
                <p className="font-black text-base sm:text-lg text-white">{service.time}</p>
                <p className="text-xs text-slate-300 font-medium leading-relaxed">{service.type}</p>
              </div>
            ))}
          </div>

          <div className="bg-white/10 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-white/15">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-2xl text-sky-400">location_on</span>
              <div>
                <p className="font-black text-sm text-white">KFM Cathedral Main Sanctuary</p>
                <p className="text-xs text-slate-300 font-medium">Yaounde, Centre Region, Cameroon</p>
              </div>
            </div>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-md flex items-center gap-1.5 flex-shrink-0"
            >
              <span className="material-symbols-outlined text-sm">directions</span>
              <span>Get Directions & Map</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. GUEST CONNECT CARD FORM (Fully Scrollable, Mobile Optimized) */}
      <section id="connect-card" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-slate-200 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-blue-700">WE’D LOVE TO CONNECT</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              First-Time Guest Connect Card
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              Let us know you stopped by! Prophet Joseph and our pastoral team would love to personally welcome you and pray for you.
            </p>
          </div>

          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                <span className="material-symbols-outlined text-3xl">check_circle</span>
              </div>
              <h3 className="text-xl font-black text-slate-900">Thank You for Connecting!</h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto font-medium">
                We are thrilled to welcome you to Kingdom Fellowship. Someone from our welcoming team will reach out with a personal greeting. God bless you!
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-6 py-2.5 rounded-full bg-slate-900 text-white text-xs font-bold"
              >
                Submit Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold pb-8">
              <div>
                <label className="block text-slate-800 mb-1.5 font-bold">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={connectForm.name}
                  onChange={e => setConnectForm({ ...connectForm, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium outline-none focus:ring-2 focus:ring-blue-700"
                  placeholder="e.g. Samuel & Grace Fon"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-800 mb-1.5 font-bold">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={connectForm.email}
                    onChange={e => setConnectForm({ ...connectForm, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium outline-none focus:ring-2 focus:ring-blue-700"
                    placeholder="name@example.com"
                  />
                </div>

                <div>
                  <label className="block text-slate-800 mb-1.5 font-bold">Phone Number / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={connectForm.phone}
                    onChange={e => setConnectForm({ ...connectForm, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium outline-none focus:ring-2 focus:ring-blue-700"
                    placeholder="+237 6xx xxx xxx"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-800 mb-1.5 font-bold">I am visiting as:</label>
                  <select
                    value={connectForm.guestStatus}
                    onChange={e => setConnectForm({ ...connectForm, guestStatus: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-bold outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    <option value="First time visitor">First-time visitor</option>
                    <option value="Looking for a church family">Looking for a church family</option>
                    <option value="Visiting from another city">Visiting from another city</option>
                    <option value="Interested in Discipleship">Interested in Discipleship</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-800 mb-1.5 font-bold">How did you hear about KFM?</label>
                  <select
                    value={connectForm.heardFrom}
                    onChange={e => setConnectForm({ ...connectForm, heardFrom: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-bold outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    <option value="Friend or Family">Friend or Family</option>
                    <option value="Social Media / YouTube">Social Media / YouTube</option>
                    <option value="Church Website">Church Website</option>
                    <option value="Outreach / Event">Community Outreach / Event</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-800 mb-1.5 font-bold">How can we pray for you? (Optional)</label>
                <textarea
                  rows="3"
                  value={connectForm.prayerRequest}
                  onChange={e => setConnectForm({ ...connectForm, prayerRequest: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium outline-none focus:ring-2 focus:ring-blue-700"
                  placeholder="Share any prayer point, question, or note..."
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-black text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 mt-2 touch-target"
              >
                <span className="material-symbols-outlined text-base">send</span>
                <span>Send My Connect Card</span>
              </button>
            </form>
          )}
        </div>
      </section>

    </div>
  );
};
