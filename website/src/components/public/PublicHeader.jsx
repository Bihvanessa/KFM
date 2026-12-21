import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import logoImg from '../../assets/logo.jpeg';

export const PublicHeader = () => {
  const location = useLocation();
  const { isAuthenticated } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Home', path: '/', icon: 'home' },
    { name: 'About Us', path: '/about', icon: 'church' },
    { name: 'Discipleship', path: '/discipleship', icon: 'school', isHighlight: true },
    { name: 'Sermons', path: '/sermons', icon: 'headphones' },
    { name: 'Gallery', path: '/gallery', icon: 'photo_library' },
    { name: 'Events', path: '/events', icon: 'event' },
    { name: 'Partnership', path: '/partnership', icon: 'handshake' },
    { name: 'Contact', path: '/contact', icon: 'mail' }
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 transition-all shadow-sm">
        <div className="h-[3px] w-full bg-gradient-to-r from-red-500 via-red-600 to-blue-600" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Church Logo & Brand Title */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-200 shadow-sm p-0.5 bg-white group-hover:scale-105 group-hover:border-blue-400 transition-all flex-shrink-0">
              <img
                src={logoImg}
                alt="Kingdom Fellowship Ministry Logo"
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-sm sm:text-base md:text-lg text-slate-900 tracking-tight leading-none flex items-center gap-1.5">
                Kingdom Fellowship
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" aria-hidden="true" />
              </span>
              <span className="text-[10px] sm:text-[11px] font-extrabold text-blue-600 tracking-wider uppercase mt-0.5">
                Ministry Global
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Bar */}
          <nav className="hidden md:flex items-center gap-1 h-full">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`h-full flex items-center px-3.5 font-bold text-sm transition-all duration-150 ${
                  isActive(link.path)
                    ? 'text-blue-700 border-b-2 border-red-600 bg-blue-50/60 font-extrabold'
                    : link.isHighlight
                    ? 'text-blue-600 font-extrabold hover:bg-blue-50'
                    : 'text-slate-700 hover:text-blue-600 hover:bg-slate-50'
                }`}
              >
                {link.name}
              </Link>
            ))}

            {/* Workers Zone Login Button */}
            <Link
              to="/login"
              className="ml-3 px-4 py-2 rounded-full bg-kfm-navy hover:bg-blue-600 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
            >
              <span className="material-symbols-outlined text-sm">lock</span>
              Workers Zone
            </Link>
          </nav>

          {/* Mobile Header Right Action - Clean & Spacious */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-800 rounded-xl hover:bg-slate-100 transition-colors touch-target flex items-center justify-center border border-slate-200"
              aria-label="Toggle mobile menu"
            >
              <span className="material-symbols-outlined text-2xl">{mobileMenuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-2 animate-fadeIn shadow-2xl max-h-[85vh] overflow-y-auto">
            {/* Ministry Leader Note */}
            <div className="px-3 py-2 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center gap-2 mb-2 text-xs font-bold text-blue-900">
              <span className="material-symbols-outlined text-base text-blue-700">church</span>
              <span>Lead Pastor: Prophet Joseph Munary</span>
            </div>

            <div className="grid grid-cols-1 gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all active:scale-[0.99] ${
                    isActive(link.path)
                      ? 'bg-blue-700 text-white shadow-md'
                      : 'text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <span className={`material-symbols-outlined text-lg ${isActive(link.path) ? 'text-white' : 'text-blue-700'}`}>
                    {link.icon}
                  </span>
                  <span>{link.name}</span>
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full text-center px-4 py-3.5 rounded-xl bg-kfm-navy hover:bg-blue-700 text-white font-black text-sm shadow active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-base">lock</span>
                <span>Workers Zone Portal (Sign In)</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Backdrop overlay for mobile menu */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-xs animate-fadeIn"
          aria-hidden="true"
        />
      )}
    </>
  );
};
