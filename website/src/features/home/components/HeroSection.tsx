import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, ChevronDown } from 'lucide-react';
import { BRAND, SERVICE_TIMES } from '@kfm/shared';
import { SplitWords } from '@/components/ui/SplitWords';
import { getHeroImages } from '@/lib/getHeroImages';
import { useScrollProgress } from '@/lib/useScrollProgress';

const SLIDE_MS = 6500;
const FADE_MS = 1400;
const ORDER = ['im2', 'im4', 'im7', 'im6', 'im5', 'im3', 'im1'];
const rank = (src: string) => {
  // dev: /src/assets/im2.jpeg · build: /assets/im2-AbC123.jpeg
  const i = ORDER.findIndex((n) => src.includes(`/${n}.`) || src.includes(`/${n}-`));
  return i === -1 ? ORDER.length : i;
};

/** Settle layer per slide state: incoming 1.08 → 1, outgoing keeps pushing in, the rest wait at 1.08 (hidden). */
const SETTLE = { active: 'scale(1)', leaving: 'scale(1.14)', waiting: 'scale(1.08)' } as const;
const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';

/**
 * Homepage hero. The track is taller than the screen and the hero is sticky inside it, so scrolling
 * first "walks into the church" (photo pushes in, copy rises and fades), then the next section slides up.
 * Progress is the CSS variable --p (0 → 1) set by useScrollProgress; reduced motion turns all of it off.
 */
export const HeroSection = () => {
  // Landscape group photos first; portraits later (they crop tightly on wide screens).
  const images: string[] = [...getHeroImages()].sort((a: string, b: string) => rank(a) - rank(b));
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [cycle, setCycle] = useState(0); // restarts the timer + progress bar
  // How many times each slide has become active. Its drift layer is keyed on this, so it restarts
  // only when the slide comes in — never when it goes out (that remount used to make it jump).
  const [entries, setEntries] = useState<number[]>(() => images.map(() => 0));
  const [ready, setReady] = useState(false); // first photo also settles in on load
  const touchX = useRef<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  const go = (i: number) => {
    const next = (i + images.length) % images.length;
    if (next !== active) {
      setLeaving(active);
      setActive(next);
      setEntries((e) => e.map((n, k) => (k === next ? n + 1 : n)));
    }
    setCycle((c) => c + 1);
  };

  useEffect(() => {
    const t = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(t);
  }, []);

  useEffect(() => {
    if (images.length < 2) return;
    const t = setTimeout(() => go(active + 1), SLIDE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, cycle, images.length]);

  // Copy can't be clicked or tabbed to once it has faded away.
  const onProgress = useCallback((p: number) => {
    const el = copyRef.current;
    if (!el) return;
    el.style.pointerEvents = p >= 0.45 ? 'none' : '';
    el.style.visibility = p >= 0.6 ? 'hidden' : '';
  }, []);
  useScrollProgress(trackRef, 'pin', onProgress);

  return (
    <div ref={trackRef} className="relative h-[max(160svh,calc(620px+60svh))] motion-reduce:h-auto">
      <section
        className="sticky top-1.5 sm:top-3 motion-reduce:static h-[calc(100svh-12px)] sm:h-[calc(100svh-24px)] min-h-[620px] max-h-[1000px] mx-1.5 sm:mx-3 mt-1.5 sm:mt-3 rounded-[22px] sm:rounded-[30px] flex flex-col overflow-hidden bg-kfm-navy text-white isolate"
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = touchX.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 50) go(active + (dx > 0 ? 1 : -1));
          touchX.current = null;
        }}
      >
        {/* Photos: one scroll "camera" layer, then per slide a fade layer › settle layer › slow drift layer */}
        <div className="absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 will-change-transform" style={{ transform: 'scale(calc(1 + var(--p, 0) * 0.25))' }}>
            {images.map((src, i) => {
              const state = !ready ? 'waiting' : i === active ? 'active' : i === leaving ? 'leaving' : 'waiting';
              return (
                <div
                  key={src}
                  className="absolute inset-0"
                  style={{ opacity: i === active ? 1 : 0, transition: `opacity ${FADE_MS}ms ${EXPO}` }}
                >
                  <div className="absolute inset-0" style={{ transform: SETTLE[state], transition: `transform ${FADE_MS}ms ${EXPO}` }}>
                    <img
                      key={entries[i]}
                      src={src}
                      alt=""
                      className="w-full h-full object-cover object-[center_25%]"
                      style={{ animation: `hero-drift ${SLIDE_MS + FADE_MS * 2}ms linear both` }}
                      loading={i === 0 ? 'eager' : 'lazy'}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-kfm-navy via-kfm-navy/55 to-kfm-navy/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-kfm-navy/85 via-kfm-navy/35 to-transparent" />
          {/* One soft warm light ray, above the photos, below the text */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div
              className="absolute -top-1/4 left-[30%] h-[150%] w-[22%] animate-light-ray motion-reduce:animate-none blur-3xl opacity-[0.13]"
              style={{ background: 'linear-gradient(180deg, rgba(255,246,230,0) 0%, rgba(255,246,230,1) 35%, rgba(255,240,215,0.85) 60%, rgba(255,246,230,0) 100%)' }}
            />
          </div>
        </div>

        {/* Copy — rises and fades as you scroll in */}
        <div className="relative flex-1 flex items-end">
          <div
            ref={copyRef}
            className="max-w-7xl w-full mx-auto px-5 sm:px-8 pt-32 pb-12 sm:pb-16 will-change-transform"
            style={{
              opacity: 'calc(1 - min(var(--p, 0) / 0.6, 1))',
              transform: 'translateY(calc(min(var(--p, 0) / 0.6, 1) * -80px))',
            }}
          >
            <p className="flex items-center gap-3 text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.24em] text-sky-200 animate-word-rise">
              <span className="w-10 h-px bg-sky-300" />
              {BRAND.name} · {BRAND.city}
            </p>

            <h1 className="mt-6 font-display font-medium text-[clamp(3rem,8.5vw,7rem)] leading-[0.95] tracking-tight max-w-4xl">
              <SplitWords
                text="Know Jesus by experience."
                delay={150}
                stagger={110}
                accentWords={['experience.']}
                accentClassName="text-sky-300"
              />
            </h1>

            <p
              className="mt-7 max-w-xl text-base sm:text-lg text-white/80 leading-relaxed animate-word-rise"
              style={{ animationDelay: '650ms' }}
            >
              A Christ-centred family in Yaoundé, growing together through prayer, fasting, the Word and
              charity. Whoever you are, there is a seat for you.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row gap-3 animate-word-rise" style={{ animationDelay: '800ms' }}>
              <a
                href="#visit"
                className="group inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-kfm-rose hover:bg-kfm-rose-hover font-bold shadow-xl shadow-kfm-rose/25 transition-all duration-300 hover:-translate-y-0.5"
              >
                Plan your visit
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <Link
                to="/sermons"
                className="group inline-flex items-center justify-center gap-3 px-7 py-4 rounded-full bg-white/10 hover:bg-white hover:text-kfm-navy-ink border border-white/30 backdrop-blur-md font-bold transition-all duration-300"
              >
                <span className="w-7 h-7 -ml-2 rounded-full bg-white text-kfm-navy-ink flex items-center justify-center transition-colors group-hover:bg-kfm-blue group-hover:text-white">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                Watch a sermon
              </Link>
            </div>
          </div>
        </div>

        {/* Service times + slide controls */}
        <div className="relative border-t border-white/15 bg-kfm-navy/40 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <dl className="grid grid-cols-3 gap-4 sm:gap-10">
              {SERVICE_TIMES.map((s) => (
                <div key={s.day}>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-200/80">{s.day}</dt>
                  <dd className="mt-1 text-sm sm:text-base font-semibold tabular-nums">{s.time}</dd>
                </div>
              ))}
            </dl>

            <div className="hidden md:flex items-center gap-5">
              <span className="text-xs font-semibold tabular-nums text-white/70">
                {String(active + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
              </span>
              <div className="flex gap-1.5">
                {images.map((src, i) => (
                  <button
                    key={src}
                    onClick={() => go(i)}
                    className="relative h-1 w-8 rounded-full bg-white/25 overflow-hidden"
                    aria-label={`Show photo ${i + 1}`}
                  >
                    {i === active && (
                      <span
                        key={cycle}
                        className="absolute inset-0 bg-white origin-left"
                        style={{ animation: `progress ${SLIDE_MS}ms linear forwards` }}
                      />
                    )}
                    {i < active && <span className="absolute inset-0 bg-white/70" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <a
          href="#welcome"
          className="hidden lg:flex absolute right-8 bottom-28 w-12 h-12 rounded-full border border-white/30 items-center justify-center text-white/80 hover:bg-white hover:text-kfm-navy-ink transition-colors"
          aria-label="Scroll down"
        >
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </a>
      </section>
    </div>
  );
};
