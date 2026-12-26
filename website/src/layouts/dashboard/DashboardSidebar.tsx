import { useLayoutEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronsLeft, LogOut, X } from 'lucide-react';
import { BRAND, PORTAL } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import logoImg from '@/assets/logo.jpeg';
import { navForRole, TEAM_NAME } from '@/features/dashboard/nav';
import { Avatar } from '@/features/dashboard/ui/kit';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

export const DashboardSidebar = ({
  mobileOpen,
  onClose,
  collapsed,
  onToggleCollapsed,
}: {
  mobileOpen: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) => {
  const { currentRole, currentRoles, currentUser, logoutWorker } = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const items = navForRole(currentRoles);

  // Sliding white highlight behind the active item
  const listRef = useRef<HTMLUListElement>(null);
  const [mark, setMark] = useState({ y: 0, h: 0 });
  useLayoutEffect(() => {
    const measure = () => {
      const el = listRef.current?.querySelector<HTMLElement>('a[aria-current="page"]');
      setMark(el ? { y: el.offsetTop, h: el.offsetHeight } : { y: 0, h: 0 });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [pathname, collapsed, items.length]);

  const signOut = async () => {
    await logoutWorker();
    navigate(PORTAL.signIn, { replace: true });
  };

  // On phones the drawer always shows labels
  const slim = collapsed && !mobileOpen;

  return (
    <>
      {mobileOpen && <div onClick={onClose} className="dash-fade fixed inset-0 z-40 bg-kfm-navy/50 backdrop-blur-sm lg:hidden" />}

      <aside
        className={cx(
          'fixed bottom-3 left-3 top-3 z-50 flex flex-col overflow-hidden rounded-[22px] bg-kfm-navy-ink text-white shadow-2xl shadow-kfm-navy/30',
          'transition-[transform,width] duration-500 ease-out-expo lg:sticky lg:bottom-auto lg:z-auto lg:h-[calc(100vh-24px)] lg:shrink-0 lg:translate-x-0 lg:shadow-none',
          mobileOpen ? 'translate-x-0' : '-translate-x-[110%]',
          slim ? 'w-[84px]' : 'w-[268px]',
        )}
        aria-label="Dashboard menu"
      >
        {/* Soft light in the corner, like the homepage's dark panels */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-kfm-blue/25 blur-3xl" />

        {/* Brand */}
        <div className={cx('relative flex items-center gap-3 pb-6 pt-6', slim ? 'justify-center px-0' : 'px-6')}>
          <img src={logoImg} alt="" className="h-11 w-11 shrink-0 rounded-full bg-white object-cover ring-2 ring-white/15" />
          {!slim && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold leading-tight">{BRAND.abbreviation} Global</p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Workers' Dashboard</p>
            </div>
          )}
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Menu */}
        <nav className="relative flex-1 overflow-y-auto overflow-x-hidden px-3 pb-4">
          {!slim && currentRole && (
            <p className="px-3 pb-3 text-[10.5px] font-bold uppercase tracking-[0.22em] text-white/35">{TEAM_NAME[currentRole as keyof typeof TEAM_NAME]}</p>
          )}
          <ul ref={listRef} className="relative space-y-1">
            <span
              className="dash-indicator bg-white shadow-[0_10px_24px_-12px_rgba(0,0,0,.6)]"
              style={{ height: mark.h, transform: `translateY(${mark.y}px)`, opacity: mark.h ? 1 : 0 }}
              aria-hidden="true"
            />
            {items.map(({ key, label, href, Icon }) => (
              <li key={key}>
                <NavLink
                  to={href}
                  end={href === '/dashboard'}
                  onClick={onClose}
                  title={slim ? label : undefined}
                  className={({ isActive }) =>
                    cx(
                      'relative z-10 flex h-12 items-center gap-3.5 rounded-[14px] text-[14px] font-semibold transition-colors duration-300',
                      slim ? 'justify-center' : 'px-4',
                      isActive ? 'text-kfm-navy-ink' : 'text-white/65 hover:bg-white/[0.06] hover:text-white',
                    )
                  }
                >
                  <Icon className="h-[19px] w-[19px] shrink-0" strokeWidth={2} />
                  {!slim && <span className="truncate">{label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Signed-in worker */}
        <div className={cx('relative border-t border-white/10 py-4', slim ? 'px-3' : 'px-4')}>
          <div className={cx('flex items-center gap-3', slim && 'flex-col')}>
            <Avatar name={currentUser?.name} photo={currentUser?.photo} size={40} className="ring-2 ring-white/15" />
            {!slim && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{currentUser?.name}</p>
                <p className="truncate text-xs text-white/45" title={currentRoles.join(' · ')}>{currentRoles.join(' · ')}</p>
              </div>
            )}
            <button
              onClick={signOut}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-[18px] w-[18px]" />
            </button>
          </div>
          <button
            onClick={onToggleCollapsed}
            className={cx(
              'mt-3 hidden h-10 w-full items-center gap-2 rounded-xl text-[13px] font-semibold text-white/45 transition-colors hover:bg-white/[0.06] hover:text-white lg:flex',
              slim ? 'justify-center' : 'px-3',
            )}
            aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
          >
            <ChevronsLeft className={cx('h-[18px] w-[18px] transition-transform duration-500', collapsed && 'rotate-180')} />
            {!slim && 'Collapse menu'}
          </button>
        </div>
      </aside>
    </>
  );
};
