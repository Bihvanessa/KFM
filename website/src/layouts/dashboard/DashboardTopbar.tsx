import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Check, ChevronDown, ExternalLink, LogOut, Menu, Repeat2, Search } from 'lucide-react';
import { ROLES } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { sectionForPath, TEAM_NAME } from '@/features/dashboard/nav';
import { useAttention } from '@/features/dashboard/useAttention';
import { Avatar } from '@/features/dashboard/ui/kit';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, open, close]);
}

const Popover = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx('dash-pop absolute right-0 top-[calc(100%+10px)] z-50 rounded-[20px] bg-white p-2 shadow-[0_24px_60px_-20px_rgba(11,34,57,.45)] ring-1 ring-slate-200/80', className)}>
    {children}
  </div>
);

const READ_KEY = 'kfm-dash-read';
const loadRead = (): string[] => {
  try {
    return JSON.parse(sessionStorage.getItem(READ_KEY) || '[]');
  } catch {
    return [];
  }
};

export const DashboardTopbar = ({ onMenu, onSearch }: { onMenu: () => void; onSearch: () => void }) => {
  const { currentUser, currentRole, logoutWorker, loginAsDemoRole } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const section = sectionForPath(pathname);
  const title = section.key === 'overview' ? 'Overview' : section.label;

  const attention = useAttention(currentRole);
  const [read, setRead] = useState<string[]>(loadRead);
  const unread = attention.filter((a) => !read.includes(a.id));
  const markAllRead = () => {
    const ids = [...new Set([...read, ...attention.map((a) => a.id)])];
    setRead(ids);
    try {
      sessionStorage.setItem(READ_KEY, JSON.stringify(ids));
    } catch {
      /* private mode: keep it in memory */
    }
  };

  const [bellOpen, setBellOpen] = useState(false);
  const [meOpen, setMeOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const meRef = useRef<HTMLDivElement>(null);
  useDismiss(bellRef, bellOpen, () => setBellOpen(false));
  useDismiss(meRef, meOpen, () => setMeOpen(false));

  const signOut = () => {
    logoutWorker();
    navigate('/login');
  };
  const switchTo = (role: string) => {
    setMeOpen(false);
    loginAsDemoRole(role);
    navigate('/dashboard');
  };

  return (
    <header className="sticky top-3 z-30 flex h-[68px] items-center gap-3 rounded-full bg-white/90 pl-3 pr-2.5 shadow-[0_10px_30px_-18px_rgba(11,34,57,.35)] ring-1 ring-slate-200/70 backdrop-blur-xl sm:pl-6">
      <button onClick={onMenu} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-kfm-navy-ink text-white lg:hidden" aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex-1">
        <p className="hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 sm:block">
          {currentRole ? TEAM_NAME[currentRole as keyof typeof TEAM_NAME] : 'Dashboard'}
        </p>
        <p className="truncate text-[17px] font-bold leading-tight text-kfm-navy-ink">{title}</p>
      </div>

      {/* Search */}
      <button
        onClick={onSearch}
        className="group hidden h-11 w-64 items-center gap-2.5 rounded-full bg-slate-100/80 px-4 text-sm text-slate-400 transition-colors hover:bg-slate-100 md:flex"
      >
        <Search className="h-4 w-4 text-slate-500" />
        <span className="flex-1 text-left">Search the dashboard</span>
        <kbd className="rounded-md bg-white px-1.5 py-0.5 font-sans text-[11px] font-semibold text-slate-500 ring-1 ring-slate-200">Ctrl K</kbd>
      </button>
      <button onClick={onSearch} className="grid h-11 w-11 place-items-center rounded-full text-slate-600 hover:bg-slate-100 md:hidden" aria-label="Search">
        <Search className="h-5 w-5" />
      </button>

      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="hidden h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-kfm-navy-ink xl:flex"
      >
        View website <ExternalLink className="h-3.5 w-3.5" />
      </a>

      {/* Notifications */}
      <div ref={bellRef} className="relative">
        <button
          onClick={() => setBellOpen((o) => !o)}
          className={cx('relative grid h-11 w-11 place-items-center rounded-full transition-colors', bellOpen ? 'bg-kfm-navy-ink text-white' : 'text-slate-600 hover:bg-slate-100')}
          aria-label={`Notifications${unread.length ? ` (${unread.length} new)` : ''}`}
          aria-expanded={bellOpen}
        >
          <Bell className="h-5 w-5" />
          {unread.length > 0 && (
            <span className="absolute right-1.5 top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-kfm-rose px-1 text-[10px] font-bold text-white ring-2 ring-white">
              {unread.length}
            </span>
          )}
        </button>
        {bellOpen && (
          <Popover className="w-[min(360px,calc(100vw-24px))] -right-14 sm:right-0">
            <div className="flex items-center justify-between px-3 pb-2 pt-2">
              <p className="text-sm font-bold text-kfm-navy-ink">Notifications</p>
              {unread.length > 0 && (
                <button onClick={markAllRead} className="flex items-center gap-1 text-xs font-semibold text-kfm-blue hover:text-kfm-navy-ink">
                  <Check className="h-3.5 w-3.5" /> Mark all as read
                </button>
              )}
            </div>
            {attention.length === 0 ? (
              <p className="px-3 pb-4 pt-2 text-sm text-slate-500">You're all caught up.</p>
            ) : (
              <ul className="max-h-[360px] overflow-y-auto">
                {attention.map((a) => {
                  const isNew = !read.includes(a.id);
                  return (
                    <li key={a.id}>
                      <Link
                        to={a.to}
                        onClick={() => setBellOpen(false)}
                        className="flex gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-slate-50"
                      >
                        <span className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', isNew ? (a.tone === 'urgent' ? 'bg-kfm-rose' : 'bg-kfm-blue') : 'bg-slate-200')} />
                        <span className="min-w-0">
                          <span className={cx('block text-sm', isNew ? 'font-semibold text-kfm-navy-ink' : 'text-slate-600')}>{a.title}</span>
                          <span className="mt-0.5 block truncate text-xs text-slate-500">{a.detail}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Popover>
        )}
      </div>

      {/* Profile */}
      <div ref={meRef} className="relative">
        <button
          onClick={() => setMeOpen((o) => !o)}
          className={cx('flex h-12 items-center gap-2.5 rounded-full pl-1 pr-1 transition-colors sm:pr-3', meOpen ? 'bg-slate-100' : 'hover:bg-slate-100')}
          aria-expanded={meOpen}
          aria-label="Account menu"
        >
          <Avatar name={currentUser?.name} photo={currentUser?.photo} size={40} />
          <span className="hidden text-left sm:block">
            <span className="block max-w-[150px] truncate text-sm font-semibold text-kfm-navy-ink">{currentUser?.name}</span>
            <span className="block text-xs text-slate-500">{currentUser?.role}</span>
          </span>
          <ChevronDown className={cx('hidden h-4 w-4 text-slate-400 transition-transform sm:block', meOpen && 'rotate-180')} />
        </button>
        {meOpen && (
          <Popover className="w-72">
            <div className="flex items-center gap-3 px-3 py-3">
              <Avatar name={currentUser?.name} photo={currentUser?.photo} size={44} />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-kfm-navy-ink">{currentUser?.name}</p>
                <p className="truncate text-xs text-slate-500">{currentUser?.email}</p>
              </div>
            </div>
            <div className="my-1 h-px bg-slate-100" />
            <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <ExternalLink className="h-4 w-4 text-slate-400" /> View website
            </a>

            {/* Sample-data phase only: lets the team preview every role. Removed once real accounts exist. */}
            <div className="my-1 h-px bg-slate-100" />
            <p className="flex items-center gap-2 px-3 pb-1 pt-2 text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-400">
              <Repeat2 className="h-3.5 w-3.5" /> Preview as
            </p>
            {Object.values(ROLES).map((r) => (
              <button
                key={r}
                onClick={() => switchTo(r)}
                className={cx(
                  'flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-slate-50',
                  r === currentRole ? 'font-semibold text-kfm-navy-ink' : 'text-slate-600',
                )}
              >
                {TEAM_NAME[r]}
                {r === currentRole && <Check className="h-4 w-4 text-kfm-blue" />}
              </button>
            ))}

            <div className="my-1 h-px bg-slate-100" />
            <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <LogOut className="h-4 w-4 text-slate-400" /> Sign out
            </button>
          </Popover>
        )}
      </div>
    </header>
  );
};
