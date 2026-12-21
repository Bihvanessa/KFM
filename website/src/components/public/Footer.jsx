import React from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/logo.jpeg';

export const Footer = () => {
  return (
    <footer className="bg-gradient-to-b from-kfm-navy to-[#041120] text-slate-100 border-t-2 border-red-600/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 md:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Branding */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-white p-0.5 border-2 border-blue-500/60 shadow-md flex-shrink-0">
                <img
                  src={logoImg}
                  alt="KFM Logo"
                  className="w-full h-full rounded-full object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-lg text-white tracking-tight leading-none flex items-center gap-1.5">
                  Kingdom Fellowship
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-bold text-sky-300 uppercase tracking-widest mt-0.5">Ministry Global</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              "Knowing Jesus by Experience." Building effective disciples for Christ through the 4 Arms: Prayer, Fasting, Study of the Word, and Charity.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-white font-black text-sm uppercase tracking-wider">Spiritual Life</h4>
            <ul className="space-y-2 text-xs font-semibold text-slate-300">
              <li><Link to="/" className="hover:text-sky-300 transition-colors">Home</Link></li>
              <li><Link to="/about" className="text-sky-300 font-bold hover:text-white transition-colors">About Us & Who We Are</Link></li>
              <li><Link to="/discipleship" className="hover:text-sky-300 transition-colors">The 4 Arms & Discipleship</Link></li>
              <li><Link to="/gallery" className="hover:text-sky-300 transition-colors">Ministry Gallery & Service Captures</Link></li>
              <li><Link to="/sermons" className="hover:text-sky-300 transition-colors">Sermons & YouTube Clips</Link></li>
              <li><Link to="/events" className="hover:text-sky-300 transition-colors">Upcoming Fellowships</Link></li>
              <li><Link to="/partnership" className="hover:text-sky-300 transition-colors">Covenant Partnership</Link></li>
            </ul>
          </div>

          {/* Col 3: The 4 Arms Gathering Times */}
          <div className="space-y-3">
            <h4 className="text-white font-black text-sm uppercase tracking-wider">The 4 Arms Schedules</h4>
            <div className="text-xs text-slate-300 space-y-2.5 font-medium">
              <div>
                <p className="font-bold text-white">🕊️ Prayer (Daily Morning Watch)</p>
                <p className="text-[11px] text-slate-400">Daily: 05:00 AM WAT & Friday Fire Vigil (22:00 PM)</p>
              </div>
              <div>
                <p className="font-bold text-white">📖 Study of the Word & Discipleship</p>
                <p className="text-[11px] text-slate-400">Wednesdays: 18:00 PM WAT & Sundays 08:00 AM</p>
              </div>
              <div>
                <p className="font-bold text-white">⏳ Consecrated Fasting & Charity</p>
                <p className="text-[11px] text-slate-400">Weekly Wednesday Fast & Monthly Charity Outreaches</p>
              </div>
            </div>
          </div>

          {/* Col 4: Contact & Workers Zone */}
          <div className="space-y-3">
            <h4 className="text-white font-black text-sm uppercase tracking-wider">Contact & Portal</h4>
            <p className="text-xs text-slate-300 leading-normal">
              KFM Cathedral Sanctuary, Yaounde, Cameroon
            </p>
            <p className="text-xs text-slate-300">
              WhatsApp: +237 670 000 000<br />
              Email: info@kfmchurch.org
            </p>
            <div className="pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900/70 hover:bg-blue-600 text-white text-xs font-bold transition-colors border border-blue-700/60"
              >
                <span className="material-symbols-outlined text-sm">lock</span>
                Workers Zone Portal
              </Link>
            </div>
          </div>

        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} Kingdom Fellowship Ministry Global. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/about" className="hover:text-white">Constitution & By-Laws</Link>
            <span>•</span>
            <Link to="/partnership" className="hover:text-white">Covenant Fellowship</Link>
            <span>•</span>
            <Link to="/login" className="hover:text-white font-bold">Workers Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
