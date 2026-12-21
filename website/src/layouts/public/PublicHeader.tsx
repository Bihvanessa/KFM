import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { BRAND } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import logoImg from '@/assets/logo.jpeg';

export const NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Sermons', path: '/sermons' },
  { name: 'Events', path: '/events' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Discipleship', path: '/discipleship' },
  { name: 'Contact', path: '/contact' },
];

/** YouTube embed URL → watch URL for "Watch Live". */
export const watchUrl = (embedUrl?: string) =>
  embedUrl ? embedUrl.replace('/embed/', '/watch?v=') : 'https://www.youtube.com';

export const PublicHeader = () => {
  const { pathname } = useLocation();
  const { livestream } = useApp();
  const isHome = pathname === '/';

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 320 && y > lastY);
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const solid = scrolled || !isHome;
  const isLive = !!livestream?.isLive;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out-expo ${
          hidden && !menuOpen ? '-translate-y-full' : 'translate-y-0'
        } ${solid ? 'bg-white/90 backdrop-blur-xl shadow-[0_1px_0_rgba(11,34,57,0.08)]' : 'bg-transparent'}`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[76px] flex items-center justify-between gap-6">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3 group shrink-0" aria-label={`${BRAND.name} — home`}>
            <span className="w-11 h-11 rounded-full bg-white ring-1 ring-black/5 shadow-sm overflow-hidden flex items-center justify-center transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-105">
              <img src={logoImg} alt="" className="w-full h-full object-contain" />
            </span>
            <span className="leading-none">
              <span className={`block font-display font-semibold text-[17px] tracking-tight transition-colors ${solid ? 'text-kfm-navy-ink' : 'text-white'}`}>
                Kingdom Fellowship
              </span>
              <span className={`block mt-1 text-[10px] font-bold uppercase tracking-[0.22em] transition-colors ${solid ? 'text-kfm-blue' : 'text-sky-200'}`}>
                Ministry Global
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.path}
                to={l.path}
                end={l.path === '/'}
                className={({ isActive }) =>
                  `link-underline pb-0.5 text-[14px] font-semibold transition-colors ${
                    solid
                      ? isActive ? 'text-kfm-blue' : 'text-slate-700 hover:text-kfm-navy-ink'
                      : isActive ? 'text-white' : 'text-white/80 hover:text-white'
                  } ${isActive ? '!bg-[length:100%_1.5px]' : ''}`
                }
              >
                {l.name}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              to="/give"
              className={`px-5 py-2.5 rounded-full text-sm font-bold border-2 transition-all duration-300 ${
                solid
                  ? 'border-kfm-navy-ink/15 text-kfm-navy-ink hover:border-kfm-blue hover:text-kfm-blue'
                  : 'border-white/70 text-white hover:bg-white hover:text-kfm-navy-ink'
              }`}
            >
              Give
            </Link>
            <a
              href={watchUrl(livestream?.embedUrl)}
              target="_blank"
              rel="noreferrer"
              className="group px-5 py-2.5 rounded-full bg-kfm-rose hover:bg-kfm-rose-hover text-white text-sm font-bold shadow-lg shadow-kfm-rose/25 flex items-center gap-2 transition-all duration-300 hover:-translate-y-0.5"
            >
              <span className="relative flex w-2.5 h-2.5">
                {isLive && <span className="absolute inset-0 rounded-full bg-white animate-ping opacity-75" />}
                <span className="relative w-2.5 h-2.5 rounded-full bg-white" />
              </span>
              {isLive ? 'Watch Live' : 'Watch Online'}
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className={`lg:hidden w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
              menuOpen ? 'bg-white/10 text-white' : solid ? 'bg-kfm-navy-ink/5 text-kfm-navy-ink' : 'bg-white/15 text-white backdrop-blur'
            }`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile full-screen menu */}
      <div
        className={`lg:hidden fixed inset-0 z-40 bg-kfm-navy transition-[clip-path] duration-700 ease-out-expo ${
          menuOpen ? '[clip-path:circle(150%_at_100%_0)]' : '[clip-path:circle(0%_at_100%_0)] pointer-events-none'
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="h-full flex flex-col px-6 pt-28 pb-10 overflow-y-auto">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((l, i) => (
              <NavLink
                key={l.path}
                to={l.path}
                end={l.path === '/'}
                tabIndex={menuOpen ? 0 : -1}
                style={{ transitionDelay: menuOpen ? `${120 + i * 50}ms` : '0ms' }}
                className={({ isActive }) =>
                  `font-display text-[2.1rem] leading-tight py-1.5 flex items-center justify-between transition-all duration-700 ease-out-expo ${
                    menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                  } ${isActive ? 'text-sky-300' : 'text-white'}`
                }
              >
                {l.name}
                <ArrowUpRight className="w-6 h-6 opacity-40" />
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto pt-10 grid grid-cols-2 gap-3">
            <Link to="/give" tabIndex={menuOpen ? 0 : -1} className="py-3.5 rounded-full border-2 border-white/40 text-white text-center font-bold">
              Give
            </Link>
            <a
              href={watchUrl(livestream?.embedUrl)}
              target="_blank"
              rel="noreferrer"
              tabIndex={menuOpen ? 0 : -1}
              className="py-3.5 rounded-full bg-kfm-rose text-white text-center font-bold"
            >
              {isLive ? '● Watch Live' : 'Watch Online'}
            </a>
            <Link to="/login" tabIndex={menuOpen ? 0 : -1} className="col-span-2 text-center text-xs font-semibold text-white/50 pt-2">
              Workers' login
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
