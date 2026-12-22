import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarPlus, MapPin } from 'lucide-react';
import type { FeaturedEvent as FeaturedEventData } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Reveal } from '@/components/ui/Reveal';
import { downloadIcs, eventStart, formatEventDate, mapsLink } from '@/lib/calendar';

const useCountdown = (target: Date) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, target.getTime() - now);
  return {
    done: diff === 0,
    parts: [
      { label: 'Days', value: Math.floor(diff / 86_400_000) },
      { label: 'Hours', value: Math.floor((diff / 3_600_000) % 24) },
      { label: 'Mins', value: Math.floor((diff / 60_000) % 60) },
      { label: 'Secs', value: Math.floor((diff / 1000) % 60) },
    ],
  };
};

/**
 * Leans up to 6° towards the cursor on devices with a mouse, and eases back to flat on leave.
 * Touch screens and reduced motion get no tilt.
 */
const MAX_TILT = 6;
const TiltCard = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const enabled = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const sync = () => { enabled.current = mq.matches; };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || !enabled.current || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5; // -0.5 … 0.5
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transition = 'transform 0.25s ease-out';
    el.style.transform = `perspective(900px) rotateX(${(-y * MAX_TILT * 2).toFixed(2)}deg) rotateY(${(x * MAX_TILT * 2).toFixed(2)}deg)`;
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = 'transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)';
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
  };
  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className="rounded-[1.75rem] overflow-hidden ring-1 ring-white/20 shadow-2xl shadow-black/50 will-change-transform"
    >
      {children}
    </div>
  );
};

const isExternal = (link?: string) => !!link && /^https?:\/\//.test(link);

/** Homepage spotlight for one event. Content is managed by the Media Team (Dashboard → Homepage Highlights). */
export const FeaturedEvent = () => {
  const { featuredEvent } = useApp() as { featuredEvent: FeaturedEventData };
  const ev = featuredEvent;
  const start = eventStart(ev.date, ev.startTime);
  const { done, parts } = useCountdown(start);
  if (!ev?.isVisible) return null;

  const when = formatEventDate(ev.date, ev.startTime);
  const location = [ev.venue, ev.address].filter(Boolean).join(', ');
  const registerClass =
    'group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-kfm-rose hover:bg-kfm-rose-hover text-white font-bold shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-0.5';

  return (
    <section id="featured" className="relative overflow-hidden isolate mx-1.5 sm:mx-3 rounded-[22px] sm:rounded-[30px] bg-kfm-navy text-white py-24 sm:py-32 scroll-mt-0" aria-labelledby="featured-title">
      {/* Atmosphere */}
      <div className="absolute -top-40 -left-40 w-[36rem] h-[36rem] rounded-full bg-kfm-blue/40 blur-[120px] animate-mist-a motion-reduce:animate-none" aria-hidden="true" />
      <div className="absolute -bottom-48 right-0 w-[30rem] h-[30rem] rounded-full bg-sky-400/15 blur-[120px] animate-mist-b motion-reduce:animate-none" aria-hidden="true" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.9) 1px, transparent 1px)', backgroundSize: '28px 28px' }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-16 items-center">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="flex items-center gap-3 text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.22em] text-sky-300">
              <span className="w-10 h-px bg-sky-300" />
              {ev.eyebrow} · {when.monthYear}
            </p>
          </Reveal>
          <Reveal delay={80}>
            <h2
              id="featured-title"
              className="mt-5 font-display text-[clamp(2.8rem,6.5vw,5.4rem)] leading-[0.95] font-semibold tracking-tight bg-gradient-to-br from-white via-white to-sky-300 bg-clip-text text-transparent pb-2"
            >
              {ev.title}
            </h2>
          </Reveal>
          {ev.ministers && (
            <Reveal delay={140}>
              <p className="mt-4 text-white/75 text-lg">
                Ministering: <strong className="text-white">{ev.ministers}</strong>
              </p>
            </Reveal>
          )}
          {ev.subtitle && (
            <Reveal delay={180}>
              <p className="mt-3 text-white/60 max-w-xl leading-relaxed">{ev.subtitle}</p>
            </Reveal>
          )}

          {/* Date / venue card */}
          <Reveal delay={240}>
            <div className="mt-9 flex flex-col sm:flex-row rounded-2xl overflow-hidden shadow-2xl shadow-black/30 max-w-xl">
              <div className="sm:w-[42%] bg-white/10 backdrop-blur-md px-6 py-5 border border-white/10 sm:border-r-0 rounded-t-2xl sm:rounded-none sm:rounded-l-2xl">
                <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-sky-200">{when.weekday}</p>
                <p className="mt-1 font-display text-2xl font-semibold">{when.dayMonthYear}</p>
                <p className="mt-0.5 text-sky-200 font-semibold">{when.time} (WAT)</p>
              </div>
              <div className="flex-1 bg-kfm-blue px-6 py-5">
                <p className="font-display text-2xl font-semibold leading-tight">{ev.venue}</p>
                {ev.address && <p className="mt-1.5 text-white/80 text-sm leading-relaxed">{ev.address}</p>}
              </div>
            </div>
          </Reveal>

          {/* Countdown */}
          <Reveal delay={300}>
            {done ? (
              <p className="mt-7 inline-flex items-center gap-2 text-sky-200 font-semibold">
                <span className="w-2 h-2 rounded-full bg-kfm-rose animate-pulse" /> Happening now — join us!
              </p>
            ) : (
              <div className="mt-7 flex gap-3" aria-label="Time until the event">
                {parts.map((p) => (
                  <div key={p.label} className="w-[4.5rem] sm:w-20 rounded-xl border border-white/15 bg-white/5 py-3 text-center">
                    <p className="font-display text-2xl sm:text-3xl font-semibold tabular-nums">{String(p.value).padStart(2, '0')}</p>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">{p.label}</p>
                  </div>
                ))}
              </div>
            )}
          </Reveal>

          {/* Actions */}
          <Reveal delay={360}>
            <div className="mt-9 flex flex-wrap gap-3">
              {isExternal(ev.registerLink) ? (
                <a href={ev.registerLink} target="_blank" rel="noreferrer" className={registerClass}>
                  Register <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
              ) : (
                <Link to={ev.registerLink || '/events'} className={registerClass}>
                  Register <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              )}
              <button
                onClick={() =>
                  downloadIcs({
                    title: ev.title,
                    description: [ev.subtitle, ev.ministers && `Ministering: ${ev.ministers}`].filter(Boolean).join('\n'),
                    location,
                    date: ev.date,
                    startTime: ev.startTime,
                    endTime: ev.endTime,
                  })
                }
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-kfm-navy-ink font-bold hover:bg-sky-100 transition-colors"
              >
                <CalendarPlus className="w-4 h-4" /> Add to calendar
              </button>
              <a
                href={mapsLink(location)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/30 font-bold hover:bg-white/10 transition-colors"
              >
                <MapPin className="w-4 h-4" /> Get directions
              </a>
            </div>
          </Reveal>
        </div>

        {/* Poster */}
        <Reveal direction="right" delay={150} className="lg:col-span-5">
          <div className="relative mx-auto max-w-md [perspective:1200px]">
            <div className="absolute inset-6 rounded-[2rem] bg-sky-400/30 blur-3xl" aria-hidden="true" />
            <div className="animate-float" style={{ ['--tilt' as string]: '3deg' }}>
              <TiltCard>
                <img src={ev.poster} alt={`${ev.title} poster`} className="w-full h-auto block" />
              </TiltCard>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
