import React, { useState } from 'react';
import { useApp } from '@/app/AppContext';
import { MINISTRY_ARMS, DISCIPLESHIP_STAGES } from '@/features/discipleship/data/mockDiscipleship';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

export const DiscipleshipPage = () => {
  const { registerDisciple } = useApp();
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [selectedArm, setSelectedArm] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    armInterest: 'Study of the Word & Prayer',
    background: 'New Believer seeking spiritual growth'
  });

  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    try {
      await registerDisciple(formData);
    } catch {
      return; // the reason is shown as a message; the form stays open and filled in
    }
    setIsEnrollModalOpen(false);
    setFormData({
      name: '',
      email: '',
      phone: '',
      armInterest: 'Study of the Word & Prayer',
      background: 'New Believer seeking spiritual growth'
    });
  };

  return (
    <div className="space-y-16 py-10 bg-white">
      
      {/* 1. HERO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-kfm-navy via-blue-900 to-blue-700 rounded-3xl p-6 sm:p-10 md:p-14 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-red-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10 max-w-3xl space-y-4 sm:space-y-5">
            <Badge variant="live" className="px-3.5 py-1 text-xs font-black shadow bg-white/15 text-sky-200 border border-sky-300/40">
              KINGDOM FELLOWSHIP MINISTRY GLOBAL • DISCIPLESHIP MANDATE
            </Badge>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              Building Effective Disciples for Christ
            </h1>

            <p className="text-sky-100 text-xs sm:text-base md:text-lg font-medium leading-relaxed">
              "Knowing Jesus by Experience." Our core spiritual heartbeat is not centered on money or ceremonies, but on transforming ordinary believers into consecrated, fruit-bearing disciples of our Lord and Savior Jesus Christ.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3">
              <button
                onClick={() => setIsEnrollModalOpen(true)}
                className="px-8 py-3.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-black text-sm transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2 touch-target"
              >
                <span className="material-symbols-outlined text-xl text-white">school</span>
                Join the Discipleship Track
              </button>
              
              <a
                href="#four-arms"
                className="px-7 py-3.5 rounded-full bg-white/15 border border-white/25 text-white font-extrabold text-sm hover:bg-white/25 transition-all text-center backdrop-blur-sm"
              >
                Explore The 4 Arms
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE 4 ARMS OF THE MINISTRY */}
      <section id="four-arms" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <Badge variant="primary">CONSTITUTIONAL PILLARS</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            The Four Arms of the Ministry
          </h2>
          <p className="text-sm text-slate-600 font-medium">
            According to the official By-Laws of Kingdom Fellowship Ministry Global, our life, spiritual discipline, and community outreach are built upon four fundamental spiritual arms:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {MINISTRY_ARMS.map((arm) => (
            <div
              key={arm.id}
              onClick={() => setSelectedArm(arm)}
              className="bg-slate-50 border border-slate-200 hover:border-blue-500 rounded-3xl p-6 transition-all duration-300 hover:shadow-xl flex flex-col justify-between group cursor-pointer"
            >
              <div className="space-y-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${arm.color} text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                  <span className="material-symbols-outlined text-3xl">{arm.icon}</span>
                </div>

                <div>
                  <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-700 transition-colors">
                    {arm.title}
                  </h3>
                  <p className="text-xs font-extrabold text-blue-700 mt-0.5">
                    {arm.subtitle}
                  </p>
                  <p className="text-[11px] font-bold text-slate-500 mt-1 italic">
                    {arm.scripture}
                  </p>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {arm.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-200">
                <p className="text-[11px] font-bold text-slate-700">
                  <span className="text-blue-700 font-black">Meeting Schedule: </span>
                  {arm.schedule}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. DISCIPLESHIP GROWTH PATHWAY (By-Laws: Romans 10:9) */}
      <section className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge variant="secondary">SPIRITUAL FORMATION</Badge>
            <h2 className="text-3xl font-black text-slate-900">The Discipleship Growth Pathway</h2>
            <p className="text-sm text-slate-600 font-medium">
              From confession of faith to mature servant leadership, our discipleship curriculum is rooted in Scripture and holistic personal development.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {DISCIPLESHIP_STAGES.map((stage) => (
              <div key={stage.step} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-3 relative">
                <span className="text-3xl font-black text-blue-600/30 block leading-none">
                  {stage.step}
                </span>
                <h3 className="text-base font-black text-slate-900 leading-snug">
                  {stage.stage}
                </h3>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[10px]">
                  {stage.reference}
                </span>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {stage.summary}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-blue-200 rounded-3xl p-8 max-w-4xl mx-auto shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="text-lg font-black text-slate-900">Are you ready to grow in Christ?</h4>
              <p className="text-xs text-slate-600 font-medium">
                Enrollment is open to all seekers of truth. No fees, no financial barriers.
              </p>
            </div>
            <button
              onClick={() => setIsEnrollModalOpen(true)}
              className="px-7 py-3 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-xs shadow-md transition-transform active:scale-95"
            >
              Enroll Now in Discipleship
            </button>
          </div>
        </div>
      </section>

      {/* 4. BY-LAWS & DISCIPLES RIGHTS & RESPONSIBILITIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="border border-slate-200 rounded-3xl p-8 bg-white shadow-sm space-y-6">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-900">Discipleship Standards & Eligibility</h3>
            <p className="text-xs text-slate-600 font-medium">
              Extracted from Article II of the By-Laws of Kingdom Fellowship Ministry Global
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-slate-700 leading-relaxed">
            <div className="space-y-3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h4 className="text-sm font-black text-blue-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-700 text-base">check_circle</span>
                Eligibility & Foundational Confession
              </h4>
              <p>
                Discipleship in the Organization shall be open to individuals who align with the religious beliefs and teachings of our LORD and Savior Jesus Christ. Prospective disciples shall complete the prescribed requirement of scripture by confessing Christ as personal Lord and Savior (Romans 10:9).
              </p>
            </div>

            <div className="space-y-3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h4 className="text-sm font-black text-blue-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-700 text-base">diversity_3</span>
                Rights and Responsibilities
              </h4>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>Attend and participate in religious services, ceremonies, and functions.</li>
                <li>Vote on matters requiring a vote as outlined in the ministry by-laws.</li>
                <li>Adhere to the religious principles, teachings, and guidelines of the Organization.</li>
                <li>Actively participate in the 4 Arms: Prayer, Fasting, Study of the Word, and Charity.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ENROLLMENT MODAL */}
      <Modal
        isOpen={isEnrollModalOpen}
        onClose={() => setIsEnrollModalOpen(false)}
        title="Enroll in KFM Discipleship Track"
      >
        <form onSubmit={handleEnrollSubmit} className="space-y-4 text-xs font-semibold pb-8">
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Begin your journey of spiritual formation and holistic Christian growth under pastoral mentorship.
          </p>

          <div>
            <label className="block text-slate-800 mb-1.5 font-bold">Full Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="e.g. Samuel Nkwelle"
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1.5 font-bold">Email Address</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="samuel@example.com"
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1.5 font-bold">Phone Number (WhatsApp)</label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium outline-none focus:ring-2 focus:ring-blue-700"
              placeholder="+237 6xx xxx xxx"
            />
          </div>

          <div>
            <label className="block text-slate-800 mb-1.5 font-bold">Primary Arm of Interest</label>
            <select
              value={formData.armInterest}
              onChange={e => setFormData({ ...formData, armInterest: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-bold outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value="Study of the Word & Prayer">Study of the Word & Prayer</option>
              <option value="Prayer & Intercession (Watchmen)">Prayer & Intercession (Watchmen)</option>
              <option value="Fasting & Consecration">Fasting & Consecration</option>
              <option value="Charity & Community Outreach">Charity & Community Outreach</option>
              <option value="All 4 Arms of Ministry">All 4 Arms of Ministry</option>
            </select>
          </div>

          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={() => setIsEnrollModalOpen(false)}
              className="w-1/2 py-3 rounded-2xl bg-slate-100 text-slate-800 font-bold text-sm hover:bg-slate-200 touch-target"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 py-3 rounded-2xl bg-blue-700 text-white font-extrabold text-sm hover:bg-blue-800 shadow-md touch-target active:scale-95"
            >
              Submit Enrollment
            </button>
          </div>
        </form>
      </Modal>

      {/* ARM DETAIL MODAL */}
      <Modal
        isOpen={!!selectedArm}
        onClose={() => setSelectedArm(null)}
        title={selectedArm ? `${selectedArm.title} — ${selectedArm.subtitle}` : ''}
      >
        {selectedArm && (
          <div className="space-y-4 text-xs font-semibold">
            <p className="text-xs font-bold text-blue-700 italic">Scriptural Anchor: {selectedArm.scripture}</p>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">{selectedArm.description}</p>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <p className="font-black text-slate-900 mb-1">Congregational Gathering:</p>
              <p className="text-slate-600 font-medium">{selectedArm.schedule}</p>
            </div>
            <button
              onClick={() => { setSelectedArm(null); setIsEnrollModalOpen(true); }}
              className="w-full py-3 rounded-xl bg-blue-700 text-white font-bold text-sm hover:bg-blue-800 shadow mt-2"
            >
              Enroll in {selectedArm.title} Track
            </button>
          </div>
        )}
      </Modal>

    </div>
  );
};
