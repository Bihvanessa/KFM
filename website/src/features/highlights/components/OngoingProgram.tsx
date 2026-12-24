import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame } from 'lucide-react';
import type { OngoingProgram as Program } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Reveal } from '@/components/ui/Reveal';
import { eventStart } from '@/lib/calendar';
import { JoinOnWhatsApp } from './JoinOnWhatsApp';

const DAY = 864e5;
/** Today's date in Cameroon (WAT) as YYYY-MM-DD. */
const watToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Douala' });
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY);
const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

/** Where the programme stands right now; re-evaluated every second so it rolls over at midnight. */
const useProgress = (p: Program) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const today = watToday();
  const total = daysBetween(p.startDate, p.endDate) + 1;
  const start = eventStart(p.startDate, '00:00').getTime();
  const end = eventStart(p.endDate, '23:59').getTime() + 59_999;
  const phase: 'upcoming' | 'live' | 'ended' = now < start ? 'upcoming' : now > end ? 'ended' : 'live';
  const day = Math.min(Math.max(daysBetween(p.startDate, today) + 1, 0), total);
  const ms = Math.max((phase === 'upcoming' ? start : end) - now, 0);
  return {
    phase,
    total,
    day,
    clock: [
      [Math.floor(ms / DAY), 'Days'],
      [Math.floor(ms / 36e5) % 24, 'Hours'],
      [Math.floor(ms / 6e4) % 60, 'Mins'],
      [Math.floor(ms / 1e3) % 60, 'Secs'],
    ] as const,
  };
};

const CTA_CLS = 'btn-sweep group inline-flex items-center gap-2 px-7 py-3.5 rounded-full btn-main font-semibold';

const CtaLink = ({ to, children }: { to: string; children: ReactNode }) => {
  const cls = CTA_CLS;
  return /^https?:\/\//.test(to) ? (
    <a href={to} target="_blank" rel="noreferrer" className={cls}>{children}</a>
  ) : (
    <Link to={to} className={cls}>{children}</Link>
  );
};

/**
 * "Happening now" band for a multi-day programme (e.g. the 30 Days Prayer Challenge).
 * Shows the day we're on, a day-by-day track and a live countdown to the last day.
 * Hidden automatically once the programme is over. Media Team edits it in Homepage Highlights.
 */
export const OngoingProgram = ({ compact = false }: { compact?: boolean }) => {
  const { ongoingProgram: p } = useApp() as { ongoingProgram?: Program };
  if (!p || !p.isVisible) return null;
  return <Band p={p} compact={compact} />;
};

const Band = ({ p, compact }: { p: Program; compact: boolean }) => {
  const { phase, total, day, clock } = useProgress(p);
  const [joining, setJoining] = useState(false);
  const closeJoin = useCallback(() => setJoining(false), []);
  if (phase === 'ended') return null;
  const daysLeft = clock[0][0];
  const lastDay = phase === 'live' && daysLeft === 0;

  return (
    <section className={compact ? 'pt-6 sm:pt-8' : 'py-6 sm:py-8'}>
      <div className="mx-1.5 sm:mx-3">
        <Reveal className="relative overflow-hidden rounded-[22px] sm:rounded-[30px] bg-kfm-ice/80">
          <div aria-hidden="true" className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-kfm-rose/10 blur-3xl" />
          <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {p.poster && (
              <div className="lg:col-span-4">
                <div className="relative mx-auto max-w-[340px] rotate-[-2deg] transition-transform duration-700 ease-out-expo hover:rotate-0 hover:scale-[1.02]">
                  <img src={p.poster} alt={`${p.title} poster`} className="w-full rounded-[22px] shadow-2xl shadow-kfm-navy/25 ring-1 ring-black/5" />
                  {phase === 'live' && (
                    <span className="absolute -top-3 -right-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-kfm-rose text-white text-[12px] font-bold uppercase tracking-[0.14em] shadow-lg">
                      <span className="relative flex w-2 h-2">
                        <span className="absolute inset-0 rounded-full bg-white animate-ping opacity-75" />
                        <span className="relative w-2 h-2 rounded-full bg-white" />
                      </span>
                      Live now
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className={p.poster ? 'lg:col-span-8' : 'lg:col-span-12'}>
              <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] text-kfm-rose">
                <Flame className="w-4 h-4" />
                {phase === 'live' ? `Happening now · Day ${day} of ${total}` : `Starts ${fmt(p.startDate)}`}
              </p>
              <h2 className="mt-4 font-display text-[clamp(2.2rem,4.6vw,3.75rem)] leading-[1] font-semibold tracking-tight text-kfm-navy-ink">
                {p.title}
              </h2>
              <p className="mt-4 text-[17px] text-slate-600">
                {p.focus && <span className="font-semibold text-kfm-navy-ink">{p.focus}</span>}
                {p.focus && p.leader && ' · '}
                {p.leader && <>with {p.leader}</>}
                <span className="text-slate-400"> · {fmt(p.startDate)} – {fmt(p.endDate)}</span>
              </p>

              {/* Day track */}
              <div className="mt-8" role="img" aria-label={phase === 'live' ? `Day ${day} of ${total}` : `${total} days`}>
                <div className="flex gap-[3px] sm:gap-1">
                  {Array.from({ length: total }, (_, i) => {
                    const n = i + 1;
                    const state = phase !== 'live' || n > day ? 'future' : n === day ? 'today' : 'done';
                    return (
                      <span
                        key={n}
                        className={`h-2.5 flex-1 rounded-full transition-colors duration-700 ${
                          state === 'done' ? 'bg-kfm-navy-ink' : state === 'today' ? 'bg-kfm-rose animate-pulse' : 'bg-slate-200'
                        }`}
                        style={{ transitionDelay: `${i * 20}ms` }}
                      />
                    );
                  })}
                </div>
                <div className="mt-2 flex justify-between text-xs text-slate-400">
                  <span>Day 1</span>
                  <span>Day {total}</span>
                </div>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-10">
                <div className="flex items-end gap-4">
                  <p className="font-display text-[clamp(3.5rem,7vw,5.5rem)] leading-[0.85] font-semibold tracking-tight text-kfm-navy-ink tabular-nums">
                    {lastDay ? 'Final' : daysLeft}
                  </p>
                  <p className="pb-1 text-lg leading-tight text-slate-600">
                    {lastDay ? (
                      <>day —<br />finish strong</>
                    ) : phase === 'live' ? (
                      <>{daysLeft === 1 ? 'day' : 'days'}<br />left</>
                    ) : (
                      <>{daysLeft === 1 ? 'day' : 'days'}<br />to go</>
                    )}
                  </p>
                </div>
                <div className="flex gap-2" aria-label="Time remaining">
                  {clock.slice(1).map(([n, l]) => (
                    <div key={l} className="w-[68px] py-2.5 rounded-2xl bg-white text-center ring-1 ring-black/[0.04]">
                      <p className="text-xl font-semibold tabular-nums text-kfm-navy-ink">{String(n).padStart(2, '0')}</p>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">{l}</p>
                    </div>
                  ))}
                </div>
              </div>

              {!compact && p.joinOnWhatsApp ? (
                <div className="mt-9">
                  <button type="button" onClick={() => setJoining(true)} className={CTA_CLS}>
                    {p.ctaLabel || 'Join the challenge'}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </button>
                  <JoinOnWhatsApp open={joining} onClose={closeJoin} programme={p.title} />
                </div>
              ) : (
                !compact &&
                p.ctaLink && (
                  <div className="mt-9">
                    <CtaLink to={p.ctaLink}>
                      {p.ctaLabel || 'Learn more'}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </CtaLink>
                  </div>
                )
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
