import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { StaffCard } from '../../components/public/StaffCard';
import { getHeroImages } from '../../utils/getHeroImages';
import pastorPhotoDefault from '../../assets/im1.jpeg';

export const AboutPage = () => {
  const { staff, submitConnectCard } = useApp();
  const visibleStaff = staff.filter(s => s.isVisible);
  const heroImages = getHeroImages();
  const heroBg = heroImages[0] || pastorPhotoDefault;

  // Guest Connect Card State (Integrated from I'm New)
  const [connectForm, setConnectForm] = useState({
    name: '',
    email: '',
    phone: '',
    guestStatus: 'First time visitor',
    prayerRequest: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleConnectSubmit = (e) => {
    e.preventDefault();
    submitConnectCard(connectForm);
    setSubmitted(true);
    setConnectForm({
      name: '',
      email: '',
      phone: '',
      guestStatus: 'First time visitor',
      prayerRequest: ''
    });
  };

  const expectations = [
    {
      icon: 'diversity_1',
      title: 'A Warm Family Welcome',
      desc: 'From our ushers at the entrance to our brethren in sanctuary, you are embraced with love and authentic kindness.'
    },
    {
      icon: 'graphic_eq',
      title: 'Vibrant Worship & Praise',
      desc: 'Experience consecrated praise and deep worship led by our choir, designed to lift up Jesus and invite the Holy Spirit.'
    },
    {
      icon: 'menu_book',
      title: 'Life-Transforming Word',
      desc: 'In-depth scriptural exposition and prophetic insight from Prophet Joseph Munary to build practical victory in your life.'
    },
    {
      icon: 'checkroom',
      title: 'Come As You Are',
      desc: 'No rigid dress codes. Whether you prefer formal attire, traditional wear, or casual clothes, there is a seat for you.'
    }
  ];

  return (
    <div className="bg-slate-50 min-h-screen pb-24 font-sans space-y-14 sm:space-y-20">
      
      {/* 1. HERO HEADER BANNER */}
      <section className="relative min-h-[45vh] sm:min-h-[50vh] flex items-center justify-center text-white overflow-hidden bg-kfm-navy">
        <div className="absolute inset-0 z-0">
          <img
            src={heroBg}
            alt="KFM Cathedral Sanctuary"
            className="w-full h-full object-cover object-center filter brightness-[0.68] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-kfm-navy via-kfm-navy/70 to-kfm-navy/40" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-600/35 border border-blue-400/40 text-sky-200 text-xs sm:text-sm font-extrabold backdrop-blur-md">
            <span className="material-symbols-outlined text-sm">church</span>
            <span>Kingdom Fellowship Ministry Global • Yaounde, Cameroon</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-serif leading-tight">
            About Us
          </h1>

          <p className="text-base sm:text-xl font-bold text-sky-300 italic">
            "Knowing Jesus by Experience"
          </p>

          <p className="text-xs sm:text-base text-slate-200 max-w-2xl mx-auto font-medium leading-relaxed">
            A vibrant, Christ-centered family in Yaounde, Cameroon, united in love and service to transform lives through prayer, the Word, and the power of the Holy Spirit.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#what-to-expect"
              className="px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-black text-xs sm:text-sm shadow-md active:scale-95 transition-all"
            >
              What to Expect
            </a>
            <a
              href="#connect-card"
              className="px-6 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-md font-bold text-xs sm:text-sm active:scale-95 transition-all"
            >
              Connect With Us
            </a>
          </div>
        </div>
      </section>

      {/* 2. NEWCOMER GUIDE: WHAT TO EXPECT (Integrated from I'm New) */}
      <section id="what-to-expect" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-black uppercase tracking-widest text-blue-700">NEW TO KFM?</span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            What Can You Expect on Your Visit?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Walking into a church for the first time should feel peaceful and welcoming. Here is what you will find when you join us:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {expectations.map((item, idx) => (
            <div
              key={idx}
              className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">{item.icon}</span>
              </div>
              <h3 className="font-black text-base text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. VISION & MISSION CARDS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-black uppercase tracking-widest text-blue-700">FOUNDATIONAL PILLARS</span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Our Vision & Mission
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm hover:border-blue-400 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">visibility</span>
            </div>
            <h3 className="text-2xl font-black text-slate-900">The Vision</h3>
            <p className="text-xs sm:text-sm text-slate-700 font-medium italic border-l-4 border-blue-600 pl-4 py-1">
              "Guided by our faith and devotion, we envision a vibrant community of believers united in love and service, transforming lives and inspiring positive change."
            </p>
            <ul className="text-xs text-slate-600 space-y-2 font-medium list-disc pl-5 pt-2">
              <li><strong>Deepen Spiritual Connection:</strong> Creating sacred space for prayer, worship, meditation, and communion with God.</li>
              <li><strong>Inclusive Fellowship:</strong> Embracing people of all walks of life in love and affirmation.</li>
              <li><strong>Holistic Development:</strong> Nurturing emotional, mental, spiritual, and physical well-being.</li>
              <li><strong>Compassionate Service:</strong> Actively serving the vulnerable and marginalized.</li>
              <li><strong>Transformative Leadership:</strong> Developing servant leaders of integrity and humility.</li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm hover:border-red-400 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">flag</span>
            </div>
            <h3 className="text-2xl font-black text-slate-900">The Mission</h3>
            <p className="text-xs sm:text-sm text-slate-700 font-medium italic border-l-4 border-red-600 pl-4 py-1">
              "To glorify the Divine, inspire lives, and serve humanity through worship, spiritual growth, compassionate outreach, and community engagement." (Ephesians 4:11-12)
            </p>
            <ul className="text-xs text-slate-600 space-y-2 font-medium list-disc pl-5 pt-2">
              <li><strong>Worship & Devotion:</strong> Transformative worship experiences fostering awe and reverence.</li>
              <li><strong>Spiritual Growth of Disciples:</strong> Equipping believers through personal mentorship and the Word.</li>
              <li><strong>Compassionate Outreach:</strong> Caring for those in need within our city and beyond.</li>
              <li><strong>Community Unity:</strong> Valuing each member’s gifts and talents (1 Peter 4:10).</li>
              <li><strong>Moral Guidance:</strong> Modeling biblical integrity and truth in our society.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. THE 4 ARMS BANNER */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-kfm-navy via-blue-900 to-blue-800 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="px-3 py-1 text-xs uppercase font-extrabold bg-blue-500/20 text-sky-300 border border-sky-400/30 rounded-full inline-block">
              ARTICLE IV • OFFICIAL CONSTITUTION
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-white">The 4 Core Arms of the Ministry</h3>
            <p className="text-xs text-slate-300">The pillars that anchor our discipleship pathway:</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
              <span className="text-2xl block mb-1">🕊️</span>
              <p className="font-black text-sm text-white">Prayer</p>
              <p className="text-[11px] text-sky-200">Daily communion & intercession</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
              <span className="text-2xl block mb-1">⏳</span>
              <p className="font-black text-sm text-white">Fasting</p>
              <p className="text-[11px] text-sky-200">Spiritual alignment & discipline</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
              <span className="text-2xl block mb-1">📖</span>
              <p className="font-black text-sm text-white">The Word</p>
              <p className="text-[11px] text-sky-200">Deep biblical exegesis</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
              <span className="text-2xl block mb-1">❤️</span>
              <p className="font-black text-sm text-white">Charity</p>
              <p className="text-[11px] text-sky-200">Serving the vulnerable</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SERVICE TIMES & LOCATION IN YAOUNDE */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-kfm-navy to-kfm-navy-mid text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="text-xs font-black text-sky-400 uppercase tracking-widest">WHEN & WHERE</span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">Join Us in Yaounde</h2>
            </div>
            <Link
              to="/events"
              className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 flex items-center gap-1.5 transition-all"
            >
              <span className="material-symbols-outlined text-sm">calendar_month</span>
              <span>Events Calendar</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-2">
              <p className="font-bold text-xs text-sky-300">Sunday Miracle Worship</p>
              <p className="font-black text-lg sm:text-xl text-white">08:00 AM & 10:30 AM WAT</p>
              <p className="text-xs text-slate-300 font-medium">In-person sanctuary service with praise, miracle ministry, and the Word.</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-2">
              <p className="font-bold text-xs text-sky-300">Wednesday Intercession & Word</p>
              <p className="font-black text-lg sm:text-xl text-white">06:00 PM – 08:00 PM WAT</p>
              <p className="text-xs text-slate-300 font-medium">Midweek prayer altar and deep verse-by-verse scriptural discipleship.</p>
            </div>
          </div>

          <div className="bg-white/10 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-white/15">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-2xl text-sky-400">location_on</span>
              <div>
                <p className="font-black text-sm text-white">KFM Cathedral Sanctuary, Yaounde</p>
                <p className="text-xs text-slate-300 font-medium">Yaounde, Centre Region, Cameroon</p>
              </div>
            </div>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-md flex items-center gap-1.5 flex-shrink-0"
            >
              <span className="material-symbols-outlined text-sm">directions</span>
              <span>Directions & Contact</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. GUEST CONNECT CARD (Integrated from I'm New) */}
      <section id="connect-card" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-slate-200 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-blue-700">WE’D LOVE TO CONNECT</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              First-Time Guest Connect Card
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              Are you new or visiting KFM? Let us know! Prophet Joseph and our pastoral team would love to welcome you and lift you up in prayer.
            </p>
          </div>

          {submitted ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                <span className="material-symbols-outlined text-3xl">check_circle</span>
              </div>
              <h3 className="text-xl font-black text-slate-900">Thank You for Connecting!</h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto font-medium">
                We are thrilled to welcome you to the KFM family. Someone from our welcoming team will reach out to say hello. God bless you!
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-6 py-2 rounded-full bg-slate-900 text-white text-xs font-bold"
              >
                Send Another Note
              </button>
            </div>
          ) : (
            <form onSubmit={handleConnectSubmit} className="space-y-4 text-xs font-semibold pb-8">
              <div>
                <label className="block text-slate-800 mb-1.5 font-bold">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={connectForm.name}
                  onChange={e => setConnectForm({ ...connectForm, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium outline-none focus:ring-2 focus:ring-blue-700"
                  placeholder="e.g. Samuel Fon"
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

              <div>
                <label className="block text-slate-800 mb-1.5 font-bold">I am:</label>
                <select
                  value={connectForm.guestStatus}
                  onChange={e => setConnectForm({ ...connectForm, guestStatus: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-bold outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="First time visitor">First-time visitor</option>
                  <option value="Looking for a church home">Looking for a church home</option>
                  <option value="Visiting from another city">Visiting from another city</option>
                  <option value="Desiring Discipleship">Desiring discipleship formation</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-800 mb-1.5 font-bold">Prayer Request or Note (Optional)</label>
                <textarea
                  rows="3"
                  value={connectForm.prayerRequest}
                  onChange={e => setConnectForm({ ...connectForm, prayerRequest: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium outline-none focus:ring-2 focus:ring-blue-700"
                  placeholder="How can we pray for you today?"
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

      {/* 7. PASTORAL COUNCIL */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-black uppercase tracking-widest text-blue-700">LEADERSHIP</span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Pastoral Council & Ministry Staff
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Servant leaders devoted to equipping the body of Christ.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleStaff.map(member => (
            <StaffCard key={member.id} member={member} />
          ))}
        </div>
      </section>

    </div>
  );
};
