import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Mail, Phone, Play } from 'lucide-react';
import { BRAND, CONTACT, SERVICE_TIMES, SOCIAL_LINKS } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { videoWatch } from '@/lib/video';
import logoImg from '@/assets/logo.jpeg';
import { hasDarkHero } from '@/lib/heroRoutes';

/** Links shown inline in the bar (desktop). Everything is also in the round menu. */
const BAR_LINKS = [
  { name: 'About', path: '/about' },
  { name: 'Sermons', path: '/sermons' },
  { name: 'Events', path: '/events' },
  { name: 'Contact', path: '/contact' },
];

export const NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'About us', path: '/about' },
  { name: 'Sermons', path: '/sermons' },
  { name: 'Events', path: '/events' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Discipleship', path: '/discipleship' },
  { name: 'Partnership', path: '/partnership' },
  { name: 'Support', path: '/support' },
  { name: 'Contact', path: '/contact' },
];

/** Stream address (Facebook or YouTube) → page to open for "Watch Online"; otherwise the church Facebook/YouTube page, else the sermons. */
export const watchUrl = (embedUrl?: string) =>
  videoWatch(embedUrl) ?? SOCIAL_LINKS.find((s) => (s.key === 'facebook' || s.key === 'youtube') && s.url)?.url ?? '/sermons';

/** Two-line burger that turns into a cross. */
const Burger = ({ open }: { open: boolean }) => (
  <span className="relative block w-[18px] h-[10px]" aria-hidden="true">
    <span className={`absolute left-0 right-0 h-[2px] rounded-full bg-current transition-all duration-500 ease-out-expo ${open ? 'top-[4px] rotate-45' : 'top-0'}`} />
    <span className={`absolute left-0 right-0 h-[2px] rounded-full bg-current transition-all duration-500 ease-out-expo ${open ? 'top-[4px] -rotate-45' : 'top-[8px]'}`} />
  </span>
);

/**
 * Header modelled on rigakvest.com: round menu button + links on the left, logo centred,
 * contact + pill buttons on the right. Transparent over the homepage hero; once you scroll
 * it morphs into a floating white capsule.
 */
export const PublicHeader = () => {
  const { pathname } = useLocation();
  const { livestream } = useApp();
  const isHome = hasDarkHero(pathname); // page opens with a dark banner

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const capsule = (scrolled || !isHome) && !menuOpen; // white floating bar
  const light = isHome && !scrolled && !menuOpen; // white text over the hero
  const isLive = !!livestream?.isLive;

  return (
    <>
      <header
        className={`fixed z-50 transition-all duration-700 ease-out-expo ${
          capsule
            ? 'top-2 sm:top-3 inset-x-2 sm:inset-x-3 h-[64px] sm:h-[72px] rounded-full bg-white/95 backdrop-blur-xl shadow-[0_8px_40px_-12px_rgba(7,29,51,0.28)] ring-1 ring-black/[0.04]'
            : 'top-2 sm:top-3 inset-x-2 sm:inset-x-3 h-[80px] sm:h-[92px] rounded-[22px] bg-transparent'
        }`}
      >
        <div className="relative h-full flex items-center justify-between pl-2.5 pr-2.5 sm:pl-3 sm:pr-3 lg:pl-4">
          {/* Left: round menu button + inline links */}
          <div className="flex items-center gap-8 xl:gap-10">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className={`w-[46px] h-[46px] sm:w-[52px] sm:h-[52px] rounded-full flex items-center justify-center transition-all duration-500 hover:scale-105 ${
                light ? 'bg-white/15 text-white ring-1 ring-white/40 backdrop-blur-md hover:bg-white hover:text-kfm-navy-ink' : 'bg-kfm-navy-ink text-white hover:bg-kfm-blue'
              }`}
            >
              <Burger open={menuOpen} />
            </button>
            <nav className="hidden lg:flex items-center gap-8" aria-label="Main">
              {BAR_LINKS.map((l) => (
                <NavLink
                  key={l.path}
                  to={l.path}
                  className={({ isActive }) =>
                    `link-underline text-[15px] font-medium transition-colors ${
                      light ? 'text-white/85 hover:text-white' : 'text-kfm-navy-ink/75 hover:text-kfm-navy-ink'
                    } ${isActive ? (light ? '!text-white' : '!text-kfm-blue') + ' !bg-[length:100%_1.5px]' : ''}`
                  }
                >
                  {l.name}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Centre: logo */}
          <Link
            to="/"
            aria-label={`${BRAND.name} — home`}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2.5 group"
          >
            <span className={`rounded-full bg-white overflow-hidden ring-1 ring-black/5 transition-all duration-700 ease-out-expo group-hover:rotate-[-8deg] ${capsule ? 'w-10 h-10 sm:w-11 sm:h-11' : 'w-12 h-12 sm:w-14 sm:h-14'}`}>
              <img src={logoImg} alt="" className="w-full h-full object-contain" />
            </span>
            <span className="hidden sm:block leading-none">
              <span className={`block text-[17px] font-bold tracking-tight transition-colors ${light ? 'text-white' : 'text-kfm-navy-ink'}`}>
                Kingdom Fellowship
              </span>
              <span className={`block mt-1 text-[10px] font-semibold uppercase tracking-[0.26em] transition-colors ${light ? 'text-white/70' : 'text-kfm-blue'}`}>
                Ministry Global
              </span>
            </span>
          </Link>

          {/* Right: contact + pills */}
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={`mailto:${CONTACT.email}`}
              className={`hidden 2xl:inline link-underline mr-3 text-[15px] font-medium ${light ? 'text-white/85' : 'text-kfm-navy-ink/75'}`}
            >
              {CONTACT.email}
            </a>
            <Link
              to="/partnership"
              className={`hidden md:inline-flex items-center h-[38px] px-5 rounded-full text-sm font-semibold transition-all duration-300 ${
                light ? 'bg-white/15 text-white ring-1 ring-white/40 backdrop-blur-md hover:bg-white hover:text-kfm-navy-ink' : 'bg-kfm-ice text-kfm-navy-ink hover:bg-kfm-blue hover:text-white'
              }`}
            >
              Partnership
            </Link>
            {isLive ? (
              // Red "Live" only while the Media Team has switched the livestream on
              <a
                href={watchUrl(livestream?.embedUrl)}
                target="_blank"
                rel="noreferrer"
                className="btn-beam sweep-host group rounded-full shadow-lg shadow-kfm-rose/25"
              >
                <span className="btn-sweep inline-flex items-center gap-2.5 h-[42px] sm:h-[48px] px-4 sm:px-6 rounded-full bg-kfm-rose group-hover:bg-kfm-rose-hover text-white text-[15px] font-semibold transition-colors duration-300">
                  <span className="relative flex w-2 h-2">
                    <span className="absolute inset-0 rounded-full bg-white animate-ping opacity-75" />
                    <span className="relative w-2 h-2 rounded-full bg-white" />
                  </span>
                  <span className="hidden sm:inline">Watch Live</span>
                  <span className="sm:hidden">Live</span>
                </span>
              </a>
            ) : (
              // Not live: a quiet navy button to the messages
              <Link
                to="/sermons"
                className={`inline-flex items-center gap-2 h-[42px] sm:h-[48px] px-4 sm:px-6 rounded-full text-[15px] font-semibold transition-colors duration-300 ${
                  light ? 'bg-white text-kfm-navy-ink hover:bg-kfm-ice' : 'bg-kfm-navy-ink text-white hover:bg-kfm-blue'
                }`}
              >
                <Play className="w-4 h-4" />
                <span className="hidden sm:inline">Watch Messages</span>
                <span className="sm:hidden">Watch</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Menu panel — a large rounded card that drops from the top */}
      <div
        className={`fixed inset-0 z-40 transition-colors duration-500 ${menuOpen ? 'bg-kfm-navy/40 backdrop-blur-sm' : 'bg-transparent pointer-events-none'}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden={!menuOpen}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute inset-x-2 sm:inset-x-3 top-2 sm:top-3 rounded-[26px] bg-white shadow-2xl overflow-hidden transition-all duration-700 ease-out-expo ${
            menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-8'
          }`}
        >
          <div className="max-h-[calc(100svh-1rem)] overflow-y-auto px-6 sm:px-12 pt-28 sm:pt-32 pb-10 sm:pb-12 grid lg:grid-cols-12 gap-10">
            <nav className="lg:col-span-7 grid sm:grid-cols-2 gap-x-10" aria-label="Menu">
              {NAV_LINKS.map((l, i) => (
                <NavLink
                  key={l.path}
                  to={l.path}
                  end={l.path === '/'}
                  tabIndex={menuOpen ? 0 : -1}
                  style={{ transitionDelay: menuOpen ? `${100 + i * 40}ms` : '0ms' }}
                  className={({ isActive }) =>
                    `group flex items-center justify-between border-b border-slate-100 py-3.5 text-[1.75rem] sm:text-[2rem] font-medium tracking-tight transition-all duration-700 ease-out-expo ${
                      menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    } ${isActive ? 'text-kfm-blue' : 'text-kfm-navy-ink hover:text-kfm-blue'}`
                  }
                >
                  {l.name}
                  <ArrowUpRight className="w-6 h-6 opacity-30 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </NavLink>
              ))}
            </nav>

            <div
              className={`lg:col-span-4 lg:col-start-9 space-y-8 transition-all duration-700 delay-200 ease-out-expo ${menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            >
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-slate-400">Service times</p>
                <ul className="mt-3 space-y-2">
                  {SERVICE_TIMES.map((s) => (
                    <li key={s.day} className="flex justify-between text-[15px]">
                      <span className="text-slate-600">{s.day}</span>
                      <span className="font-semibold text-kfm-navy-ink tabular-nums">{s.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2 text-[15px]">
                <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-slate-400">Contact</p>
                <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} tabIndex={menuOpen ? 0 : -1} className="flex items-center gap-2 text-kfm-navy-ink hover:text-kfm-blue"><Phone className="w-4 h-4" />{CONTACT.phone}</a>
                <a href={`tel:${CONTACT.phoneAlt.replace(/\s/g, '')}`} tabIndex={menuOpen ? 0 : -1} className="flex items-center gap-2 text-kfm-navy-ink hover:text-kfm-blue"><Phone className="w-4 h-4" />{CONTACT.phoneAlt}</a>
                <a href={`mailto:${CONTACT.email}`} tabIndex={menuOpen ? 0 : -1} className="flex items-center gap-2 text-kfm-navy-ink hover:text-kfm-blue"><Mail className="w-4 h-4" />{CONTACT.email}</a>
              </div>
              <Link
                to="/#appointment"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between w-full h-14 px-6 rounded-full bg-kfm-navy-ink text-white font-semibold hover:bg-kfm-blue transition-colors"
              >
                Book an appointment <ArrowUpRight className="w-5 h-5" />
              </Link>            </div>
          </div>
        </div>
      </div>
    </>
  );
};
