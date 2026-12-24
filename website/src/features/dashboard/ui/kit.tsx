import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, type LucideIcon } from 'lucide-react';
import { initials } from '@/features/dashboard/nav';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/** Staggered entrance: pass the block's order. */
export const rise = (i: number) => ({ className: 'dash-rise', style: { '--i': i } as CSSProperties });

/* ───────── Page header ───────── */
export const PageHeader = ({
  eyebrow,
  title,
  intro,
  actions,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
}) => (
  <header className="dash-rise flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
    <div className="min-w-0">
      {eyebrow && (
        <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-kfm-blue">
          <span className="h-px w-8 bg-kfm-blue/50" />
          {eyebrow}
        </p>
      )}
      <h1 className="mt-3 font-display text-[2rem] leading-[1.05] text-kfm-navy-ink sm:text-[2.6rem]">{title}</h1>
      {intro && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-500">{intro}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
  </header>
);

/* ───────── Panel (white card) ───────── */
export const Panel = ({
  title,
  action,
  children,
  className,
  style,
  bodyClassName,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  bodyClassName?: string;
}) => (
  <section className={cx('rounded-[22px] bg-white ring-1 ring-slate-200/70 shadow-[0_1px_2px_rgba(11,34,57,.04)]', className)} style={style}>
    {(title || action) && (
      <div className="flex items-center justify-between gap-4 px-6 pt-5">
        {title && <h2 className="text-[15px] font-bold text-kfm-navy-ink">{title}</h2>}
        {action}
      </div>
    )}
    <div className={cx('p-6', Boolean(title || action) && 'pt-4', bodyClassName)}>{children}</div>
  </section>
);

export const PanelLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="group inline-flex items-center gap-1 text-[13px] font-semibold text-kfm-blue hover:text-kfm-navy-ink">
    {children}
    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
  </Link>
);

/* ───────── Numbers that count up ───────── */
export const AnimatedNumber = ({ value, format = (n) => n.toLocaleString('en-US') }: { value: number; format?: (n: number) => string }) => {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setShown(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1100);
      setShown(Math.round((1 - Math.pow(1 - t, 3)) * value));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{format(shown)}</>;
};

export const formatXAF = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M` : n >= 10_000 ? `${Math.round(n / 1000)}k` : n.toLocaleString('en-US');

/* ───────── Stat card ───────── */
export interface Stat {
  label: string;
  value: number | string;
  hint?: string;
  Icon: LucideIcon;
  to?: string;
  unit?: string;
  format?: (n: number) => string;
}

export const StatCard = ({ stat, index = 0 }: { stat: Stat; index?: number }) => {
  const { label, value, hint, Icon, to, unit, format } = stat;
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-semibold text-slate-500">{label}</p>
        <span className="hidden h-10 w-10 shrink-0 place-items-center rounded-full bg-kfm-blue-mist sm:grid text-kfm-blue transition-colors duration-300 group-hover:bg-kfm-navy-ink group-hover:text-white">
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-3 font-display text-[2rem] leading-none text-kfm-navy-ink sm:text-[2.4rem]">
        {typeof value === 'number' ? <AnimatedNumber value={value} format={format} /> : value}
        {unit && <span className="ml-1.5 font-sans text-sm font-semibold text-slate-400">{unit}</span>}
      </p>
      {hint && <p className="mt-2.5 text-[13px] text-slate-500">{hint}</p>}
    </>
  );
  const cls =
    'group block rounded-[22px] bg-white p-4 sm:p-5 ring-1 ring-slate-200/70 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgba(11,34,57,.45)] hover:ring-slate-300';
  return to ? (
    <Link to={to} {...rise(index)} className={cx(cls, 'dash-rise')}>
      {body}
    </Link>
  ) : (
    <div {...rise(index)} className={cx(cls, 'dash-rise')}>
      {body}
    </div>
  );
};

/* ───────── Status label (calm tones only) ───────── */
const PILL_TONES = {
  neutral: 'bg-slate-100 text-slate-600',
  blue: 'bg-kfm-blue-mist text-kfm-blue',
  navy: 'bg-kfm-navy-ink text-white',
  green: 'bg-[#E8F6F0] text-[#17805A]',
  amber: 'bg-[#FBF3E2] text-[#93670F]',
  rose: 'bg-kfm-rose-soft text-kfm-rose-hover',
} as const;
export type PillTone = keyof typeof PILL_TONES;

export const StatusPill = ({ tone = 'neutral', children, dot }: { tone?: PillTone; children: ReactNode; dot?: boolean }) => (
  <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold', PILL_TONES[tone])}>
    {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
    {children}
  </span>
);

/* ───────── Avatar ───────── */
export const Avatar = ({ name, photo, size = 40, className }: { name?: string; photo?: string; size?: number; className?: string }) =>
  photo ? (
    <img src={photo} alt="" className={cx('shrink-0 rounded-full object-cover', className)} style={{ width: size, height: size }} />
  ) : (
    <span
      className={cx('grid shrink-0 place-items-center rounded-full bg-kfm-blue-mist font-bold text-kfm-navy-ink', className)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );

/* ───────── Empty state ───────── */
export const EmptyState = ({ Icon, title, children, action }: { Icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) => (
  <div className="flex flex-col items-center px-6 py-10 text-center">
    <span className="grid h-14 w-14 place-items-center rounded-full bg-kfm-blue-mist text-kfm-blue">
      <Icon className="h-6 w-6" />
    </span>
    <p className="mt-4 font-semibold text-kfm-navy-ink">{title}</p>
    {children && <p className="mt-1 max-w-xs text-sm text-slate-500">{children}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

/* ───────── Loading shimmer ───────── */
export const Skeleton = ({ className, style }: { className?: string; style?: CSSProperties }) => (
  <div className={cx('dash-skeleton', className)} style={style} aria-hidden="true" />
);

/* ───────── Segmented tabs with a sliding highlight ───────── */
export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
  label,
}: {
  tabs: { value: T; label: ReactNode; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
  label: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ x: 0, w: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const el = wrap.current?.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(value)}"]`);
      if (el) setBox({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [value, tabs.length]);

  return (
    <div ref={wrap} role="tablist" aria-label={label} className={cx('relative inline-flex max-w-full overflow-x-auto rounded-full bg-slate-100 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden', className)}>
      <span className="dash-tab-indicator" style={{ width: box.w, transform: `translateX(${box.x}px)`, opacity: box.w ? 1 : 0 }} />
      {tabs.map((t) => {
        const on = t.value === value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={on}
            data-value={t.value}
            onClick={() => onChange(t.value)}
            className={cx(
              'relative z-10 flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-sm sm:px-4 font-semibold transition-colors duration-300',
              on ? 'text-white' : 'text-slate-500 hover:text-kfm-navy-ink',
            )}
          >
            {t.label}
            {t.count !== undefined && <span className={cx('text-xs', on ? 'text-white/60' : 'text-slate-400')}>{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ───────── Form fields ───────── */
export const fieldCls =
  'w-full rounded-2xl border-0 bg-slate-50 px-4 py-3.5 text-[15px] text-kfm-navy-ink ring-1 ring-slate-200 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-kfm-blue';

export const Field = ({ label, hint, children, htmlFor }: { label: string; hint?: ReactNode; children: ReactNode; htmlFor?: string }) => (
  <div>
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold text-kfm-navy-ink">
        {label}
      </label>
      {hint && <span className="text-xs text-slate-400">{hint}</span>}
    </div>
    {children}
  </div>
);
