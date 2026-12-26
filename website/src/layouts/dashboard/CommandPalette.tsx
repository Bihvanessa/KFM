import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, ExternalLink, LogOut, Search } from 'lucide-react';
import { PORTAL } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { navForRole } from '@/features/dashboard/nav';
import { useAttention } from '@/features/dashboard/useAttention';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

interface Entry {
  id: string;
  group: string;
  label: string;
  hint?: string;
  Icon: typeof Search;
  run: () => void;
}

/** Ctrl/⌘ + K: jump to any page this role can open, or to something that needs attention. */
export const CommandPalette = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { currentRoles, logoutWorker } = useApp();
  const navigate = useNavigate();
  const attention = useAttention(currentRoles);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const entries = useMemo<Entry[]>(() => {
    const go = (to: string) => () => navigate(to);
    return [
      ...navForRole(currentRoles).map((n) => ({ id: n.key, group: 'Pages', label: n.label, Icon: n.Icon, run: go(n.href) })),
      ...attention.map((a) => ({ id: a.id, group: 'Needs attention', label: a.title, hint: a.detail, Icon: CornerDownLeft, run: go(a.to) })),
      { id: 'site', group: 'Other', label: 'Open the website', Icon: ExternalLink, run: () => window.open('/', '_blank') },
      {
        id: 'out',
        group: 'Other',
        label: 'Sign out',
        Icon: LogOut,
        run: async () => {
          await logoutWorker();
          navigate(PORTAL.signIn, { replace: true });
        },
      },
    ];
  }, [currentRoles, attention, navigate, logoutWorker]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? entries.filter((e) => `${e.label} ${e.hint ?? ''}`.toLowerCase().includes(term)) : entries;
  }, [entries, q]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);
  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  const choose = (e?: Entry) => {
    if (!e) return;
    onClose();
    e.run();
  };

  let lastGroup = '';
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-3 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search the dashboard">
      <div className="dash-fade absolute inset-0 bg-kfm-navy/45 backdrop-blur-sm" onClick={onClose} />
      <div className="dash-pop relative w-full max-w-xl overflow-hidden rounded-[24px] bg-white shadow-[0_40px_100px_-30px_rgba(7,29,51,.6)]" style={{ transformOrigin: 'top center' }}>
        <div className="flex items-center gap-3 border-b border-slate-100 px-5">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === 'Enter') {
                choose(results[active]);
              } else if (e.key === 'Escape') {
                onClose();
              }
            }}
            placeholder="Search pages and tasks…"
            className="h-16 flex-1 bg-transparent text-[16px] text-kfm-navy-ink placeholder:text-slate-400 focus:outline-none"
          />
          <kbd className="rounded-md bg-slate-100 px-1.5 py-0.5 font-sans text-[11px] font-semibold text-slate-500">Esc</kbd>
        </div>
        <ul ref={listRef} className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-500">Nothing matches "{q}".</li>}
          {results.map((e, i) => {
            const header = e.group !== lastGroup ? e.group : null;
            lastGroup = e.group;
            return (
              <li key={e.id}>
                {header && <p className="px-3 pb-1.5 pt-3 text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-400">{header}</p>}
                <button
                  data-idx={i}
                  onMouseMove={() => setActive(i)}
                  onClick={() => choose(e)}
                  className={cx('flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors', i === active ? 'bg-kfm-navy-ink text-white' : 'text-kfm-navy-ink')}
                >
                  <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full', i === active ? 'bg-white/10' : 'bg-kfm-blue-mist text-kfm-blue')}>
                    <e.Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{e.label}</span>
                    {e.hint && <span className={cx('block truncate text-xs', i === active ? 'text-white/60' : 'text-slate-500')}>{e.hint}</span>}
                  </span>
                  {i === active && <CornerDownLeft className="h-4 w-4 text-white/60" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
