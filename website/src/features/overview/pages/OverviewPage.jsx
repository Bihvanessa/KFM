import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '@/app/AppContext';
import { ActivityLogStream } from '@/features/logs/components/ActivityLogStream';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ROLES } from '@kfm/shared';

export const OverviewPage = () => {
  const {
    currentUser,
    currentRole,
    sermons,
    toggleSermonStatus,
    shortVideos,
    galleryMoments = [],
    galleryRetentionSettings = { retentionDays: 30 },
    events,
    staff,
    workers,
    disciples,
    updateDiscipleStage,
    visitors = [],
    partners,
    updatePartnerStatus,
    prayerRequests = [],
    updatePrayerRequestStatus,
    donationStats,
    donations,
    devotionals = [],
    logs = [],
    approveWorker,
    rejectWorker,
    ordinations,
    approveOrdination,
    marriages,
    livestream,
    addAnnouncement,
    announcements = [],
    eventRegistrations = [],
    contactMessages = []
  } = useApp();

  // Access is decided by role only (department is an organisational label).
  const isMedia = currentRole === ROLES.MEDIA;
  const isSecretary = currentRole === ROLES.SECRETARY;
  const isPastoral = currentRole === ROLES.ASSISTANT_PASTOR;
  const isSeniorPastor = currentRole === ROLES.SENIOR_PASTOR;
  const isAdmin = currentRole === ROLES.SYSTEM_ADMIN;

  const today = new Date().toISOString().substring(0, 10);
  const upcomingEvents = events.filter(e => e.status === 'published' && e.date >= today);
  const registeredSeats = eventRegistrations.reduce((sum, r) => sum + (r.tickets || 1), 0);
  const newMessages = contactMessages.filter(m => m.status === 'New');

  const pendingWorkers = workers.filter(w => w.status === 'Pending');

  // Lead Pastor Directive Modal State
  const [isDirectiveModalOpen, setIsDirectiveModalOpen] = useState(false);
  const [directiveForm, setDirectiveForm] = useState({
    title: '',
    category: 'Apostolic Directive',
    message: ''
  });

  const handleDirectiveSubmit = (e) => {
    e.preventDefault();
    addAnnouncement({
      title: `[Apostolic Directive] ${directiveForm.title}`,
      category: 'Presidential Decree',
      message: directiveForm.message,
      date: new Date().toISOString().substring(0, 10)
    });
    setIsDirectiveModalOpen(false);
    setDirectiveForm({ title: '', category: 'Apostolic Directive', message: '' });
  };

  const [overviewRange, setOverviewRange] = useState('month');

  return (
    <div className="space-y-7 font-sans pb-10">
      
      {/* 1. WELCOME HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-kfm-navy via-kfm-navy-mid to-blue-900 p-6 sm:p-8 text-white shadow-xl border border-blue-900/50">
        {/* Subtle background church cross graphic watermark */}
        <div className="absolute right-3 -bottom-6 opacity-15 pointer-events-none select-none text-sky-300">
          <svg className="w-48 h-48 sm:w-60 sm:h-60" viewBox="0 0 100 100" fill="currentColor">
            <rect x="44" y="10" width="12" height="80" rx="3" />
            <rect x="25" y="32" width="50" height="12" rx="3" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-xs sm:text-sm font-medium text-sky-200/80 block">
              Welcome back,
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              {currentUser?.name ? (currentUser.name.includes('Joseph') ? 'Prophet Joseph' : currentUser.name) : 'Prophet Joseph'}
            </h2>
            <p className="text-xs sm:text-sm text-sky-200/90 italic font-serif leading-relaxed pt-1">
              “For the kingdom of God is not a matter of talk but of power.”
            </p>
            <span className="text-[11px] font-bold tracking-wider text-sky-300 uppercase block">
              1 Corinthians 4:20
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 relative z-10">
            {isSeniorPastor && (
              <button
                onClick={() => setIsDirectiveModalOpen(true)}
                className="px-4 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5 touch-target active:scale-95"
              >
                <span className="material-symbols-outlined text-base">campaign</span>
                Issue Pastoral Directive
              </button>
            )}
            <Link
              to="/"
              className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors border border-white/15 flex items-center gap-1.5 touch-target"
            >
              <span className="material-symbols-outlined text-base text-sky-300">public</span>
              Public Website
            </Link>
          </div>
        </div>
      </div>

      {/* 2. CHURCH OVERVIEW SECTION (2x2 Grid with Clean Stat Cards & Trend Badges) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
            Church Overview
          </h3>
          <div className="relative">
            <select
              value={overviewRange}
              onChange={(e) => setOverviewRange(e.target.value)}
              className="appearance-none bg-white border border-slate-200 hover:border-slate-300 rounded-full px-4 py-1.5 pr-8 text-xs font-bold text-slate-700 shadow-xs outline-none cursor-pointer"
            >
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
            </select>
            <span className="material-symbols-outlined text-sm text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
              keyboard_arrow_down
            </span>
          </div>
        </div>

        {/* 2x2 Grid (4-col on desktop, 2-col on mobile) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {/* Total Members */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-all">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <span className="material-symbols-outlined text-xl sm:text-2xl">group</span>
            </div>
            <p className="text-xs font-bold text-slate-500">Total Members</p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-none mt-1">
              {246 + disciples.length}
            </p>
            <p className="text-[11px] sm:text-xs font-bold text-emerald-600 flex items-center gap-0.5 mt-2">
              <span>↑</span> 12%
            </p>
          </div>

          {/* New Visitors */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-all">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-sky-100 text-blue-700 flex items-center justify-center mb-3">
              <span className="material-symbols-outlined text-xl sm:text-2xl">person_add</span>
            </div>
            <p className="text-xs font-bold text-slate-500">New Visitors</p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-none mt-1">
              {35 + visitors.length}
            </p>
            <p className="text-[11px] sm:text-xs font-bold text-emerald-600 flex items-center gap-0.5 mt-2">
              <span>↑</span> 20%
            </p>
          </div>

          {/* Upcoming Events */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-all">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-3">
              <span className="material-symbols-outlined text-xl sm:text-2xl">calendar_month</span>
            </div>
            <p className="text-xs font-bold text-slate-500">Upcoming Events</p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-none mt-1">
              {events.filter(e => e.status === 'published').length || 4}
            </p>
            <p className="text-[11px] sm:text-xs font-bold text-emerald-600 flex items-center gap-0.5 mt-2">
              <span>↑</span> 33%
            </p>
          </div>

          {/* Total Giving */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-all">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center mb-3">
              <span className="material-symbols-outlined text-xl sm:text-2xl">volunteer_activism</span>
            </div>
            <p className="text-xs font-bold text-slate-500">Total Giving</p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-none mt-1">
              {`${(donationStats.totalAmount / 1000000).toFixed(2)}M XAF`}
            </p>
            <p className="text-[11px] sm:text-xs font-bold text-emerald-600 flex items-center gap-0.5 mt-2">
              <span>↑</span> 18%
            </p>
          </div>
        </div>
      </section>

      {/* 3. RECENT ACTIVITY STREAM (Matching Reference Screen 2) */}
      <section className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="text-base sm:text-lg font-black text-slate-900">
            Recent Activity
          </h3>
          <Link
            to="/dashboard/logs"
            className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1"
          >
            View All
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>

        <div className="space-y-3.5 divide-y divide-slate-100">
          {/* Activity 1 */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-lg">person</span>
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black text-slate-900 truncate">New member registered</p>
                <p className="text-[11px] text-slate-500 font-medium truncate">Sophia Nguimah</p>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap pl-2">2 hours ago</span>
          </div>

          {/* Activity 2 */}
          <div className="flex items-center justify-between pt-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-sky-100 text-blue-700 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-lg">calendar_today</span>
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black text-slate-900 truncate">Event created</p>
                <p className="text-[11px] text-slate-500 font-medium truncate">Youth Conference 2026</p>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap pl-2">4 hours ago</span>
          </div>

          {/* Activity 3 */}
          <div className="flex items-center justify-between pt-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-lg">volunteer_activism</span>
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black text-slate-900 truncate">New offering received</p>
                <p className="text-[11px] text-slate-500 font-medium truncate">$250.00 (Tithes & Offerings)</p>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap pl-2">6 hours ago</span>
          </div>

          {/* Activity 4 */}
          <div className="flex items-center justify-between pt-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-lg">mail</span>
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black text-slate-900 truncate">New message</p>
                <p className="text-[11px] text-slate-500 font-medium truncate">Prayer Request from Jean M.</p>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap pl-2">8 hours ago</span>
          </div>
        </div>
      </section>

      {/* 4. INSPIRATIONAL QUOTE FOOTER (Matching Reference Screen 2 bottom) */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 text-center shadow-xs">
        <p className="text-xs sm:text-sm text-slate-600 font-medium italic flex items-center justify-center gap-2">
          <span className="material-symbols-outlined text-slate-400 text-base">church</span>
          “The church is not a building, it's a people — called, gathered and sent by God.”
        </p>
      </div>

      {/* ========================================================
          DETAILED DEPARTMENT MANAGEMENT MODULES
      ======================================================== */}
      {isSeniorPastor && (
        <div className="space-y-8 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-slate-900">
              Apostolic Governance & Oversight
            </h3>
            <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-50 text-blue-700 border border-blue-200">
              Presidential Council
            </span>
          </div>

          {/* Section A: Ordinations & Marriage Oversight (By-Laws Articles III & IV) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Ordination & Calling Discernment */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-700"></span>
                  <h3 className="font-black text-base text-slate-900">
                    Ordinations & Calling Discernment
                  </h3>
                </div>
                <Badge variant="secondary">By-Laws Article III</Badge>
              </div>

              <p className="text-xs text-slate-500 font-medium">
                Ministers undergoing character assessment, discernment, and spiritual formation for formal laying on of hands and ordination:
              </p>

              <div className="space-y-3">
                {ordinations.map(ord => (
                  <div key={ord.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-black text-xs text-slate-900">{ord.candidateName}</h4>
                        <p className="text-[11px] font-bold text-blue-700">{ord.calling}</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        ord.status.includes('Granted')
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {ord.status}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600">
                      <strong>Formation: </strong>{ord.trainingPeriod} • {ord.characterAssessment}
                    </p>

                    {!ord.status.includes('Granted') && (
                      <div className="pt-2 border-t border-slate-200 flex justify-end">
                        <button
                          onClick={() => approveOrdination(ord.id)}
                          className="px-4 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-[11px] shadow transition-all flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">verified</span>
                          Grant Presidential Blessing
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Marriage Ceremonies & Pre-marital Counselling */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                  <h3 className="font-black text-base text-slate-900">
                    Marriage Ceremonies & Counselling
                  </h3>
                </div>
                <Badge variant="secondary">By-Laws Article III</Badge>
              </div>

              <p className="text-xs text-slate-500 font-medium">
                Couples currently undergoing pre-marital counselling and administrative review for holy matrimony:
              </p>

              <div className="space-y-3">
                {marriages.map(m => (
                  <div key={m.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-start justify-between">
                      <h4 className="font-black text-xs text-slate-900">{m.couple}</h4>
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                        Wedding: {m.weddingDate}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 font-medium">
                      <strong>Status: </strong>{m.counsellingStatus}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Officiating Minister: <strong className="text-slate-800">{m.officiatingMinister}</strong> • {m.civilStatus}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Section B: Doctrinal Sermons Review & Approval Center */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-base text-slate-900">
                  Doctrinal Review & Sermon Approvals
                </h3>
                <p className="text-xs text-slate-500">
                  As Lead Pastor, you can review audio sermons uploaded by the Media Team and toggle Approve / Unpublish.
                </p>
              </div>
              <Link to="/dashboard/sermons" className="text-xs font-bold text-blue-700 hover:underline">
                Manage Media →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sermons.map(s => (
                <div key={s.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                        {s.series}
                      </span>
                      <Badge variant={s.status === 'published' ? 'success' : 'warning'}>
                        {s.status.toUpperCase()}
                      </Badge>
                    </div>
                    <h4 className="font-bold text-xs text-slate-900 line-clamp-1 mt-2">{s.title}</h4>
                    <p className="text-[11px] text-slate-500 font-medium">{s.speaker} • {s.scripture}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-mono">{s.duration}</span>
                    <button
                      onClick={() => toggleSermonStatus(s.id)}
                      className={`px-3 py-1 rounded-xl text-xs font-extrabold transition-all ${
                        s.status === 'published'
                          ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {s.status === 'published' ? 'Unpublish' : 'Approve'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section C: Covenant Partners Network & Spiritual Stewardship */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-700"></span>
                  <h3 className="font-black text-base text-slate-900">
                    Covenant Partners Network & Pastoral Onboarding
                  </h3>
                </div>
                <p className="text-xs text-slate-500">
                  Voluntary covenant partners standing with the vision in prayer, missions, charity, and media expansion.
                </p>
              </div>
              <Badge variant="live" className="bg-blue-50 text-blue-800 border-blue-200 font-black">
                {partners.length} Active Partners
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {partners.map(p => (
                <div key={p.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-black text-xs text-slate-900">{p.name}</h4>
                      <p className="text-[11px] text-slate-500">{p.email} • {p.phone}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">{p.city ? `${p.city}, ` : ''}{p.country}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      p.status?.includes('Active')
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {p.status || 'Active Covenant'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-xs flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Committed Pillar:</span>
                      <strong className="text-blue-700 font-extrabold text-[11px]">{p.pillar}</strong>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">Joined {p.registeredAt}</span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-200 text-xs">
                    <span className="text-[10px] text-slate-500 font-bold">Pastoral Status:</span>
                    <select
                      value={p.status || 'Active Covenant'}
                      onChange={e => updatePartnerStatus(p.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-bold text-slate-800 outline-none"
                    >
                      <option value="Active Covenant">Active Covenant</option>
                      <option value="Pastoral Onboarding Complete">Pastoral Onboarding Complete</option>
                      <option value="Special Intercession Assigned">Special Intercession Assigned</option>
                      <option value="Pending Pastoral Review">Pending Pastoral Review</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section D: Discipleship Pathway Cohort Roster (Spiritual Formation) */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                  <h3 className="font-black text-base text-slate-900">
                    Discipleship Formation Roster & Advancement
                  </h3>
                </div>
                <p className="text-xs text-slate-500">
                  Brethren enrolled in the KFM 4-Stage Discipleship Track (Romans 10:9 to 1 Peter 4:10).
                </p>
              </div>
              <Link to="/discipleship" className="text-xs font-bold text-blue-700 hover:underline">
                View Discipleship Syllabus →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {disciples.map(disc => (
                <div key={disc.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-black text-xs text-slate-900">{disc.name}</h4>
                      <p className="text-[11px] text-slate-500">{disc.email} • {disc.phone}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                      Enrolled: {disc.enrolledDate || '2026-08'}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 font-medium">
                    <strong>Pillar Focus: </strong><span className="text-blue-700 font-bold">{disc.armInterest || 'All 4 Arms'}</span>
                  </p>

                  <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-slate-500">Spiritual Stage:</span>
                    <select
                      value={disc.currentStage}
                      onChange={e => updateDiscipleStage(disc.id, e.target.value)}
                      className="w-full sm:w-auto px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-bold text-slate-800 outline-none"
                    >
                      <option value="Stage 1: Confession & Salvation (Romans 10:9)">Stage 1: Confession & Salvation</option>
                      <option value="Stage 2: Spiritual Growth (Ephesians 4:11-12)">Stage 2: Spiritual Growth</option>
                      <option value="Stage 3: Holistic Character (Galatians 5:22)">Stage 3: Holistic Character</option>
                      <option value="Stage 4: Transformative Leadership (1 Peter 4:10)">Stage 4: Transformative Leadership</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section E: Pastoral Counseling Inquiries & Prayer Petitions Inbox */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                  <h3 className="font-black text-base text-slate-900">
                    Pastoral Care & Prayer Petitions Inbox
                  </h3>
                </div>
                <p className="text-xs text-slate-500">
                  Direct counseling appointments, healing petitions, and spiritual requests submitted by believers.
                </p>
              </div>
              <Badge variant="secondary">
                {prayerRequests.length} Petitions
              </Badge>
            </div>

            <div className="space-y-3">
              {prayerRequests.map(req => (
                <div key={req.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-black uppercase">
                        {req.subject}
                      </span>
                      <h4 className="font-black text-xs text-slate-900">{req.name}</h4>
                      <span className="text-[10px] text-slate-400">({req.phone || req.email})</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">{req.submittedAt}</span>
                  </div>

                  <p className="text-xs text-slate-700 italic bg-white p-3 rounded-xl border border-slate-200/60">
                    "{req.message}"
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] font-bold text-slate-500">
                      Status: <strong className="text-blue-700">{req.status}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      {req.status !== 'Prayed Over & Anointed' && (
                        <button
                          onClick={() => updatePrayerRequestStatus(req.id, 'Prayed Over & Anointed')}
                          className="px-3 py-1 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-[11px] shadow transition-all flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-xs">verified</span>
                          Mark Prayed Over
                        </button>
                      )}
                      {req.status !== 'Pastoral Counseling Scheduled' && req.subject.includes('Counseling') && (
                        <button
                          onClick={() => updatePrayerRequestStatus(req.id, 'Pastoral Counseling Scheduled')}
                          className="px-3 py-1 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-[11px] transition-all"
                        >
                          Schedule Session
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section F: Key Ministry Milestones Stream (Important Activities Only) */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Key Ministry Milestones & Apostolic Stream
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time kingdom progress: disciple enrollments, partnership intents, sermon approvals, and worker onboarding. Routine logins/logouts are excluded.
                </p>
              </div>
              <Link to="/dashboard/logs" className="text-xs font-bold text-blue-700 hover:underline">
                View Full Stream →
              </Link>
            </div>

            <ActivityLogStream limit={5} filterTrivial={true} />
          </div>

        </div>
      )}

      {/* ========================================================
          SECRETARY: EVENTS, ANNOUNCEMENTS & CONTACT MESSAGES
      ======================================================== */}
      {isSecretary && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <StatCard
              title="Upcoming Events"
              value={upcomingEvents.length}
              icon="event"
              change="Published"
              changeType="positive"
              subtitle="Services & programmes"
              accent="blue"
              progress={70}
            />
            <StatCard
              title="Event Registrations"
              value={registeredSeats}
              icon="how_to_reg"
              change={`${eventRegistrations.length} sign-ups`}
              changeType="info"
              subtitle="Seats booked online"
              accent="indigo"
              progress={60}
            />
            <StatCard
              title="New Messages"
              value={newMessages.length}
              icon="mail"
              change={newMessages.length > 0 ? 'Needs reply' : 'All read'}
              changeType={newMessages.length > 0 ? 'warning' : 'positive'}
              subtitle="From the contact form"
              accent="amber"
              progress={newMessages.length > 0 ? 90 : 20}
            />
            <StatCard
              title="Active Announcements"
              value={announcements.filter(a => a.status === 'active').length}
              icon="campaign"
              change="Live on site"
              changeType="positive"
              subtitle="Church notices"
              accent="emerald"
              progress={55}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900">Latest Contact Messages</h3>
                <Link to="/dashboard/messages" className="text-xs font-bold text-blue-700 hover:underline">
                  All Messages →
                </Link>
              </div>
              <div className="space-y-3">
                {contactMessages.length === 0 && (
                  <p className="text-sm text-slate-500">No messages yet.</p>
                )}
                {contactMessages.slice(0, 5).map(item => (
                  <div key={item.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">{item.subject}</p>
                      <p className="text-[11px] text-slate-500 truncate">{item.name} • {item.email}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <Badge variant={item.status === 'New' ? 'warning' : 'default'}>{item.status}</Badge>
                      <p className="text-[10px] text-slate-400 mt-1">{item.submittedAt}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-black text-slate-900">Secretariat Actions</h3>
              <div className="space-y-2.5">
                <Link
                  to="/dashboard/events"
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-700 text-white font-bold text-xs flex items-center justify-between hover:bg-blue-800 shadow"
                >
                  <span>Create or Update Events</span>
                  <span className="material-symbols-outlined text-sm">add</span>
                </Link>
                <Link
                  to="/dashboard/announcements"
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-between"
                >
                  <span>Post an Announcement</span>
                  <span className="material-symbols-outlined text-sm">campaign</span>
                </Link>
                <Link
                  to="/dashboard/messages"
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-between"
                >
                  <span>Review Contact Messages</span>
                  <span className="material-symbols-outlined text-sm">mail</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MEDIA & TECH: NO SYSTEM LOGS, SERMONS & CLIPS FOCUSED
      ======================================================== */}
      {isMedia && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <StatCard
              title="Service Gallery Captures"
              value={galleryMoments.length}
              icon="photo_library"
              change={`${galleryMoments.filter(m => m.mediaType === 'video').length} Short Videos`}
              changeType="positive"
              subtitle="Photos & Service Moment Videos"
              accent="indigo"
              progress={90}
            />
            <StatCard
              title="Audio Sermons"
              value={sermons.length}
              icon="graphic_eq"
              change="+2 Published"
              changeType="positive"
              subtitle="Full Message Teachings"
              accent="blue"
              progress={80}
            />
            <StatCard
              title="Retention Policy"
              value={`${galleryRetentionSettings.retentionDays} Days`}
              icon="history"
              change="Auto-Delete Active"
              changeType="positive"
              subtitle="Service Media Retention"
              accent="amber"
              progress={60}
            />
            <StatCard
              title="Broadcast Sanctuary"
              value={livestream.isLive ? 'LIVE' : 'STANDBY'}
              icon="sensors"
              change={`${livestream.viewers} Viewers`}
              changeType="positive"
              subtitle="Online Broadcast"
              accent="emerald"
              progress={livestream.isLive ? 100 : 45}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-slate-900">Recent Service Capturing Moments</h3>
                  <p className="text-xs text-slate-500">Service photos and moment videos added by the media team</p>
                </div>
                <Link to="/dashboard/gallery" className="text-xs font-bold text-blue-700 hover:underline">
                  Manage Gallery ({galleryMoments.length}) →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {galleryMoments.slice(0, 4).map(moment => (
                  <div key={moment.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          moment.mediaType === 'video' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {moment.mediaType === 'video' ? '🎬 Short Video' : '📸 Photo'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">{moment.serviceDate}</span>
                      </div>
                      <h4 className="font-bold text-xs text-slate-900 line-clamp-1 mt-2">{moment.title}</h4>
                      <p className="text-[11px] text-slate-500 font-medium line-clamp-2">{moment.caption}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                      <span className="text-blue-700 font-bold">{moment.serviceType}</span>
                      <Link to="/dashboard/gallery" className="text-slate-600 hover:text-blue-700 font-bold">
                        Manage →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-black text-slate-900">Media Studio Controls</h3>
              <div className="space-y-2.5">
                <Link
                  to="/dashboard/gallery"
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-700 text-white font-bold text-xs flex items-center justify-between hover:bg-blue-800 shadow"
                >
                  <span>Add Service Media / Auto-Purge</span>
                  <span className="material-symbols-outlined text-sm">add_photo_alternate</span>
                </Link>
                <Link
                  to="/dashboard/sermons"
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-between"
                >
                  <span>Upload Audio Sermon</span>
                  <span className="material-symbols-outlined text-sm">upload</span>
                </Link>
                <Link
                  to="/dashboard/announcements"
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-between"
                >
                  <span>Publish Media Notice</span>
                  <span className="material-symbols-outlined text-sm">campaign</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          PASTORAL CARE: PRAYER ALTAR & VIGILS (Assistant Pastor)
      ======================================================== */}
      {isPastoral && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <StatCard
              title="24/7 Watchmen Shifts"
              value="4 Watches"
              icon="record_voice_over"
              change="Altar Active"
              changeType="positive"
              subtitle="Unbroken Intercession"
              accent="indigo"
              progress={100}
            />
            <StatCard
              title="Fasting Assemblies"
              value="Wednesdays"
              icon="hourglass_empty"
              change="Consecration Day"
              changeType="positive"
              subtitle="Spiritual Discipline"
              accent="amber"
              progress={75}
            />
            <StatCard
              title="Watchmen Warriors"
              value="18 Brethren"
              icon="group"
              change="Full Roster"
              changeType="positive"
              subtitle="Intercession Committee"
              accent="blue"
              progress={90}
            />
            <StatCard
              title="Friday Fire Vigil"
              value="Monthly"
              icon="local_fire_department"
              change="22:00 PM WAT"
              changeType="positive"
              subtitle="Night Watch"
              accent="emerald"
              progress={85}
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-lg font-black text-slate-900">Watchmen Altar Directives</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <span className="text-xs font-black text-blue-700">1ST WATCH (00:00 - 03:00)</span>
                <p className="text-xs text-slate-700 font-medium">Spiritual Gatekeeping & Family Protection.</p>
                <p className="text-[11px] font-bold text-slate-500">Lead: Elder David Mbah</p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <span className="text-xs font-black text-blue-700">2ND WATCH (03:00 - 06:00)</span>
                <p className="text-xs text-slate-700 font-medium">Morning Glory & Breaking Strongholds.</p>
                <p className="text-[11px] font-bold text-slate-500">Lead: Pauline Mbarga</p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <span className="text-xs font-black text-blue-700">NOON WATCH (12:00 - 13:00)</span>
                <p className="text-xs text-slate-700 font-medium">Kingdom Expansion & Ministry Leadership.</p>
                <p className="text-[11px] font-bold text-slate-500">Lead: Prophet Joseph Munary & Intercessory Team</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          PASTORAL & DISCIPLESHIP DIRECTORATE
      ======================================================== */}
      {isPastoral && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <StatCard
              title="Disciples in Cohort"
              value={disciples.length}
              icon="school"
              change="Stages 1 - 4"
              changeType="positive"
              subtitle="Mentorship Roster"
              accent="blue"
              progress={85}
            />
            <StatCard
              title="Devotionals Published"
              value="8 Articles"
              icon="menu_book"
              change="Weekly Exegesis"
              changeType="positive"
              subtitle="Study of the Word"
              accent="indigo"
              progress={75}
            />
            <StatCard
              title="Pastoral Staff"
              value={staff.length}
              icon="groups"
              change="Council Active"
              changeType="positive"
              subtitle="Shepherds"
              accent="amber"
              progress={100}
            />
            <StatCard
              title="Ordinations Pending"
              value="2 Candidates"
              icon="verified"
              change="Under Examination"
              changeType="positive"
              subtitle="Character Assessment"
              accent="emerald"
              progress={60}
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-lg font-black text-slate-900">Discipleship Pathway Roster</h3>
            <div className="space-y-3">
              {disciples.map(disc => (
                <div key={disc.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">{disc.name}</h4>
                    <p className="text-[11px] text-slate-500">{disc.email} • {disc.phone}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">
                    {disc.currentStage}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          SYSTEM ADMINISTRATOR: FULL SYSTEM LOGS & WORKER APPROVALS
      ======================================================== */}
      {isAdmin && (
        <div className="space-y-8">
          
          {/* Pending Worker Approvals Alert Card */}
          {pendingWorkers.length > 0 && (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-6 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-500 animate-ping"></span>
                  <h3 className="text-base font-black text-amber-950">
                    Pending Worker Account Approvals ({pendingWorkers.length})
                  </h3>
                </div>
                <Link to="/dashboard/workers" className="text-xs font-bold text-amber-800 hover:underline">
                  View Full Roster →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {pendingWorkers.map(w => (
                  <div key={w.id} className="bg-white p-4 rounded-2xl border border-amber-200 space-y-3 shadow-sm">
                    <div>
                      <h4 className="font-black text-sm text-slate-900">{w.name}</h4>
                      <p className="text-xs text-slate-600">{w.email} • {w.phone}</p>
                      <p className="text-xs font-bold text-blue-700 mt-1">
                        Requested: {w.department} ({w.role})
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                      <button
                        onClick={() => approveWorker(w.id)}
                        className="w-1/2 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow transition-all"
                      >
                        Approve Access
                      </button>
                      <button
                        onClick={() => rejectWorker(w.id)}
                        className="w-1/2 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <StatCard
              title="Total Workers"
              value={workers.length}
              icon="manage_accounts"
              change={`${pendingWorkers.length} Pending Approval`}
              changeType={pendingWorkers.length > 0 ? 'warning' : 'positive'}
              subtitle="All Ministry Departments"
              accent="blue"
              progress={85}
            />
            <StatCard
              title="System Uptime"
              value="99.98%"
              icon="verified"
              change="Healthy"
              changeType="positive"
              subtitle="Server & Application"
              accent="emerald"
              progress={99}
            />
            <StatCard
              title="Security Audit Stream"
              value="Active"
              icon="receipt_long"
              change="Full Technical Logs"
              changeType="positive"
              subtitle="Traceability & Security"
              accent="indigo"
              progress={80}
            />
            <StatCard
              title="Disciples & Partners"
              value={disciples.length + partners.length}
              icon="diversity_3"
              change="Active Fellowship"
              changeType="positive"
              subtitle="Community Records"
              accent="amber"
              progress={90}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900">Complete Security & Activity Audit Trail</h3>
                <Link to="/dashboard/logs" className="text-xs font-bold text-blue-700 hover:underline">
                  Full Log Stream →
                </Link>
              </div>
              <ActivityLogStream limit={5} filterTrivial={false} />
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-black text-slate-900">Admin Operations</h3>
              <div className="space-y-2.5">
                <Link
                  to="/dashboard/workers"
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-700 text-white font-bold text-xs flex items-center justify-between hover:bg-blue-800 shadow"
                >
                  <span>Worker Approvals & Roster</span>
                  <span className="material-symbols-outlined text-sm">how_to_reg</span>
                </Link>
                <Link
                  to="/dashboard/logs"
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-between"
                >
                  <span>Technical System Logs</span>
                  <span className="material-symbols-outlined text-sm">receipt_long</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LEAD PASTOR ISSUE DIRECTIVE MODAL */}
      <Modal
        isOpen={isDirectiveModalOpen}
        onClose={() => setIsDirectiveModalOpen(false)}
        title="Issue Apostolic Pastoral Directive"
      >
        <form onSubmit={handleDirectiveSubmit} className="space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-slate-800 mb-1">Directive Title</label>
            <input
              type="text"
              required
              value={directiveForm.title}
              onChange={e => setDirectiveForm({ ...directiveForm, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="e.g. 7-Day Consecrated Prayer & Fasting for Cameroon"
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1">Apostolic Message & Instructions</label>
            <textarea
              rows="4"
              required
              value={directiveForm.message}
              onChange={e => setDirectiveForm({ ...directiveForm, message: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="Enter the directive instructions for all disciples and departments..."
            ></textarea>
          </div>

          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={() => setIsDirectiveModalOpen(false)}
              className="w-1/2 py-2.5 rounded-xl bg-slate-100 text-slate-800 font-bold text-sm hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 py-2.5 rounded-xl bg-blue-700 text-white font-bold text-sm hover:bg-blue-800 shadow"
            >
              Publish Directive
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
