import React, { useState } from 'react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';

export const PartnershipPage = () => {
  const { registerPartner } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [partnerRef, setPartnerRef] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    pillar: 'Intercessory & Prayer Partner',
    country: 'Cameroon',
    city: '',
    commitmentNotes: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const newPartner = await registerPartner(form);
      setPartnerRef(newPartner.id);
      setSubmitted(true);
    } catch {
      /* the reason is shown as a message; the form stays filled in */
    }
  };

  return (
    <div className="space-y-16 py-10 bg-white">
      
      {/* 1. HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-kfm-navy via-blue-950 to-blue-900 rounded-3xl p-6 sm:p-10 md:p-14 text-white shadow-2xl relative overflow-hidden border border-blue-900/50">
          <div className="relative z-10 max-w-3xl space-y-4 sm:space-y-5">
            <Badge variant="live" className="px-3.5 py-1 text-xs font-black shadow bg-white/10 text-sky-300 border border-sky-400/50">
              OFFICIAL MINISTRY COVENANT FELLOWSHIP
            </Badge>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Covenant Partnership
            </h1>

            <p className="text-slate-300 text-xs sm:text-base md:text-lg font-medium leading-relaxed">
              At Kingdom Fellowship Ministry Global, partnership is a sacred fellowship of vision, prayer, and kingdom impact — never a solicitation or begging for money. We invite believers who share the vision of building effective disciples to partner with us through official, prayerful processing.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <a
                href="#partnership-form"
                className="px-8 py-3.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-black text-sm shadow-xl transition-all active:scale-95 touch-target flex items-center justify-center gap-2 text-center"
              >
                <span className="material-symbols-outlined text-xl">handshake</span>
                Apply for Official Partnership
              </a>
              <a
                href="#pillars"
                className="px-7 py-3.5 rounded-full bg-white/10 border border-white/20 text-white font-extrabold text-sm hover:bg-white/20 transition-all text-center backdrop-blur-sm"
              >
                Partnership Pillars
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE THREE PILLARS OF PARTNERSHIP */}
      <section id="pillars" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <Badge variant="secondary">SACRED RESPONSIBILITY</Badge>
          <h2 className="text-3xl font-black text-slate-900">How We Stand Together</h2>
          <p className="text-sm text-slate-600 font-medium">
            Partnership is grounded in mutual commitment, prayer covering from Prophet Joseph Munary and Elders, and shared eternal reward.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-7 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">diversity_1</span>
            </div>
            <h3 className="text-lg font-black text-slate-900">1. Intercessory Fellowship</h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Standing with the ministry leadership in fervent prayer. Partners receive monthly prophetic prayer bulletins and special pastoral covering for their households.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-7 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">volunteer_activism</span>
            </div>
            <h3 className="text-lg font-black text-slate-900">2. Charity & Compassionate Outreach</h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Supporting the Charity Arm to uplift the vulnerable, feed needy families, sponsor youth education, and execute community health and hospital visits.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-7 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-blue-900 flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">account_balance</span>
            </div>
            <h3 className="text-lg font-black text-slate-900">3. Vision & Expansion Stewardship</h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Voluntary contributions overseen strictly by the constitutional Financial Committee with quarterly transparency audits. No coercion, only joyful commitment.
            </p>
          </div>
        </div>
      </section>

      {/* 3. OFFICIAL PROCESS WORKFLOW */}
      <section className="bg-slate-50 border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <h3 className="text-2xl font-black text-slate-900">The Official Onboarding Process</h3>
            <p className="text-xs text-slate-600 mt-1">Four simple, structured steps to formalize your covenant fellowship.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-2">
              <span className="text-xs font-black text-blue-700">STEP 1</span>
              <h4 className="text-sm font-black text-slate-900">Online Intent Application</h4>
              <p className="text-xs text-slate-600">Submit your basic contact information and selected partnership focus.</p>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-2">
              <span className="text-xs font-black text-blue-700">STEP 2</span>
              <h4 className="text-sm font-black text-slate-900">Secretariat Review</h4>
              <p className="text-xs text-slate-600">The KFM Secretariat contacts you to verify details and welcome you into the network.</p>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-2">
              <span className="text-xs font-black text-blue-700">STEP 3</span>
              <h4 className="text-sm font-black text-slate-900">Pastoral Welcome & Blessing</h4>
              <p className="text-xs text-slate-600">A personal welcome session with KFM pastoral elders and orientation into our prayer altar.</p>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-2">
              <span className="text-xs font-black text-blue-700">STEP 4</span>
              <h4 className="text-sm font-black text-slate-900">Covenant Certificate</h4>
              <p className="text-xs text-slate-600">Official Partner ID and access to the quarterly KFM Global Kingdom briefing.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PARTNERSHIP APPLICATION FORM */}
      <section id="partnership-form" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xl space-y-6">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-2xl font-black text-slate-900">Partnership Intent Application</h3>
            <p className="text-xs text-slate-600 font-medium">
              Please provide your details below. Our Secretariat will contact you for official processing.
            </p>
          </div>

          {submitted ? (
            <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                <span className="material-symbols-outlined text-3xl">check</span>
              </div>
              <h4 className="text-xl font-black text-emerald-900">Application Submitted for Processing</h4>
              <p className="text-xs text-emerald-800 font-medium max-w-md mx-auto leading-relaxed">
                Thank you for your devotion to God's work. Your application has been logged under reference <strong className="font-mono text-emerald-950">{partnerRef}</strong>. The KFM Secretariat will reach out via WhatsApp/Email.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-6 py-2.5 rounded-full bg-emerald-700 text-white font-bold text-xs hover:bg-emerald-800 shadow"
              >
                Submit Another Application
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-800 mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                    placeholder="e.g. Dr. Roland Fon"
                  />
                </div>

                <div>
                  <label className="block text-slate-800 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                    placeholder="roland@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-800 mb-1">Phone Number (WhatsApp)</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                    placeholder="+237 6xx xxx xxx"
                  />
                </div>

                <div>
                  <label className="block text-slate-800 mb-1">Country & City</label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={e => setForm({ ...form, city: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                    placeholder="Yaounde, Cameroon"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-800 mb-1">Primary Pillar of Partnership</label>
                <select
                  value={form.pillar}
                  onChange={e => setForm({ ...form, pillar: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="Intercessory & Prayer Partner">Intercessory & Prayer Partner (Spiritual watch)</option>
                  <option value="Charity & Community Outreach Partner">Charity & Community Outreach Partner (Serving the needy)</option>
                  <option value="Strategic Vision & Stewardship Partner">Strategic Vision & Stewardship Partner</option>
                  <option value="Youth Mentorship & Educational Discipleship">Youth Mentorship & Educational Discipleship</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-800 mb-1">Personal Note / Message of Commitment</label>
                <textarea
                  rows="3"
                  value={form.commitmentNotes}
                  onChange={e => setForm({ ...form, commitmentNotes: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                  placeholder="Tell us what God has placed in your heart regarding KFM Global..."
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-sm shadow-lg transition-transform active:scale-95 touch-target"
              >
                Submit Application for Official Processing
              </button>
            </form>
          )}
        </div>
      </section>

    </div>
  );
};
