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

// Scroll choreography (p = 0 → 1 over the pinned track)
const ZOOM_FROM = 0.04; // letters start flying at us
const ZOOM_TO = 0.6; //    …and are fully past by here
const REVEAL_AT = 0.56; // headline + controls start to appear
const REVEAL_SPAN = 0.16;

const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Homepage hero — "zoom through the words".
 * A navy layer with KNOW JESUS. cut into it sits over the church photos (white text + multiply blend,
 * so the photos show through the letters). Scrolling flies the camera into the full stop until the
 * photo fills the screen, then the headline, buttons and service times come in. The hero is sticky
 * inside a tall track; progress comes from useScrollProgress. Reduced motion: a normal, static hero.
 */
export type HeroVariant = 'words' | 'window';

export const HeroSection = ({ variant = 'words' }: { variant?: HeroVariant }) => {
  // Landscape group photos first; portraits later (they crop tightly on wide screens).
  const images: string[] = [...getHeroImages()].sort((a: string, b: string) => rank(a) - rank(b));
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [cycle, setCycle] = useState(0);
  // Times each slide has become active; its drift layer is keyed on this so it restarts only on entry.
  const [entries, setEntries] = useState<number[]>(() => images.map(() => 0));
  const [ready, setReady] = useState(false);
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [revealed, setRevealed] = useState(reduced); // headline shown (re-runs its entrance each time)
  const touchX = useRef<number | null>(null);

  const trackRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const photosRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const geo = useRef<{ ox: number; oy: number; target: number } | null>(null);
  const revealedRef = useRef(reduced);
  // "window" variant
  const winRef = useRef<HTMLDivElement>(null);
  const gapRef = useRef<HTMLDivElement>(null);
  const wordARef = useRef<HTMLSpanElement>(null);
  const wordBRef = useRef<HTMLSpanElement>(null);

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

  // Where the full stop is, and how far to scale so it covers the whole screen. Re-measured on resize.
  useEffect(() => {
    const dirty = () => { geo.current = null; };
    window.addEventListener('resize', dirty);
    document.fonts?.ready.then(dirty);
    return () => window.removeEventListener('resize', dirty);
  }, []);
  const measure = () => {
    const layer = maskRef.current;
    const dot = dotRef.current;
    if (!layer || !dot) return null;
    const prev = layer.style.transform;
    layer.style.transform = 'none';
    const L = layer.getBoundingClientRect();
    const D = dot.getBoundingClientRect();
    layer.style.transform = prev;
    const ox = D.left - L.left + D.width / 2;
    const oy = D.top - L.top + D.height / 2;
    const far = Math.max(Math.hypot(ox, oy), Math.hypot(L.width - ox, oy), Math.hypot(ox, L.height - oy), Math.hypot(L.width - ox, L.height - oy));
    return { ox, oy, target: Math.max((far * 2.3) / Math.max(D.width, 1), 8) };
  };

  const onProgress = useCallback((p: number) => {
    if (reduced) return;
    const win = winRef.current;
    if (win) {
      // A small photo window in the middle opens out to the whole hero; the words slide apart.
      const W = win.offsetWidth;
      const H = win.offsetHeight;
      const wide = W >= 1024;
      const w0 = wide ? Math.min(W * 0.34, 540) : W * 0.64;
      const h0 = wide ? Math.min(H * 0.54, 580) : Math.min(H * 0.3, w0 * 1.05);
      const t = smooth(clamp((p - ZOOM_FROM) / (ZOOM_TO - ZOOM_FROM)));
      const e = t;
      const ix = ((W - w0) / 2) * (1 - e);
      const iy = ((H - h0) / 2) * (1 - e);
      const rad = 28 * (1 - e);
      win.style.clipPath = `inset(${iy.toFixed(1)}px ${ix.toFixed(1)}px round ${rad.toFixed(1)}px)`;
      if (gapRef.current) {
        gapRef.current.style.width = `${w0}px`;
        gapRef.current.style.height = `${h0}px`;
      }
      const push = (wide ? W : H) * 0.55 * e;
      const fade = String(1 - clamp(t * 1.6));
      const axis = wide ? 'X' : 'Y';
      if (wordARef.current) {
        wordARef.current.style.transform = `translate${axis}(${-push}px)`;
        wordARef.current.style.opacity = fade;
      }
      if (wordBRef.current) {
        wordBRef.current.style.transform = `translate${axis}(${push}px)`;
        wordBRef.current.style.opacity = fade;
      }
    }
    const layer = maskRef.current;
    if (layer) {
      if (!geo.current) geo.current = measure();
      const g = geo.current;
      if (g) {
        const t = smooth(clamp((p - ZOOM_FROM) / (ZOOM_TO - ZOOM_FROM)));
        const s = Math.exp(Math.log(g.target) * t * t); // accelerates like a real fly-in
        layer.style.transformOrigin = `${g.ox}px ${g.oy}px`;
        layer.style.transform = `scale(${s.toFixed(3)})`;
      }
      const fade = 1 - clamp((p - (ZOOM_TO - 0.08)) / 0.08);
      layer.style.opacity = String(fade);
      layer.style.visibility = fade <= 0 ? 'hidden' : '';
    }
    if (photosRef.current) photosRef.current.style.transform = `scale(${(1.18 - 0.18 * clamp(p / ZOOM_TO)).toFixed(4)})`;
    const r = clamp((p - REVEAL_AT) / REVEAL_SPAN);
    if (shadeRef.current) shadeRef.current.style.opacity = String(r);
    if (uiRef.current) {
      uiRef.current.style.opacity = String(r);
      uiRef.current.style.pointerEvents = r > 0.6 ? '' : 'none';
      uiRef.current.style.visibility = r <= 0 ? 'hidden' : '';
    }
    if (cueRef.current) cueRef.current.style.opacity = String(1 - clamp(p / 0.06));
    // Replay the headline entrance whenever we arrive (hysteresis avoids flicker at the threshold).
    const want = revealedRef.current ? p > REVEAL_AT - 0.06 : p >= REVEAL_AT;
    if (want !== revealedRef.current) {
      revealedRef.current = want;
      setRevealed(want);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useScrollProgress(trackRef, 'pin', onProgress);

  return (
    <div ref={trackRef} className="relative h-[max(240svh,calc(620px+140svh))] motion-reduce:h-auto">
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
        {/* Photos: scroll "camera" layer › per slide fade › settle › slow drift */}
        <div
          ref={winRef}
          className="absolute inset-0"
          aria-hidden="true"
          style={reduced || variant !== 'window' ? undefined : { clipPath: 'inset(30% 33% round 28px)' }}
        >
          <div ref={photosRef} className="absolute inset-0" style={reduced ? undefined : { transform: 'scale(1.18)' }}>
            {images.map((src, i) => {
              const state = !ready ? 'waiting' : i === active ? 'active' : i === leaving ? 'leaving' : 'waiting';
              return (
                <div key={src} className="absolute inset-0" style={{ opacity: i === active ? 1 : 0, transition: `opacity ${FADE_MS}ms ${EXPO}` }}>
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
          {/* Shade for legible text — fades in with the headline so the letters show the photo bright */}
          <div ref={shadeRef} className="absolute inset-0" style={reduced ? undefined : { opacity: 0 }}>
            <div className="absolute inset-0 bg-gradient-to-t from-kfm-navy via-kfm-navy/55 to-kfm-navy/30" />
            <div className="absolute inset-0 bg-gradient-to-r from-kfm-navy/85 via-kfm-navy/35 to-transparent" />
          </div>
          {/* Soft warm light ray */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div
              className="absolute -top-1/4 left-[30%] h-[150%] w-[22%] animate-light-ray motion-reduce:animate-none blur-3xl opacity-[0.13]"
              style={{ background: 'linear-gradient(180deg, rgba(255,246,230,0) 0%, rgba(255,246,230,1) 35%, rgba(255,240,215,0.85) 60%, rgba(255,246,230,0) 100%)' }}
            />
          </div>
        </div>

        {/* Headline, buttons, service times — appear once we've flown through the letters */}
        <div ref={uiRef} className="relative flex-1 flex flex-col" style={reduced ? undefined : { opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}>
          <div className="relative flex-1 flex items-end">
            <div key={revealed ? 'in' : 'out'} className="max-w-7xl w-full mx-auto px-5 sm:px-8 pt-32 pb-12 sm:pb-16">
              <p className="flex items-center gap-3 text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.24em] text-sky-200 animate-word-rise">
                <span className="w-10 h-px bg-sky-300" />
                {BRAND.name} · {BRAND.city}
              </p>
              <h1 className="mt-6 font-display font-medium text-[clamp(3rem,8.5vw,7rem)] leading-[0.95] tracking-tight max-w-4xl">
                <SplitWords text="Know Jesus by experience." delay={150} stagger={110} accentWords={['experience.']} accentClassName="text-sky-300" />
              </h1>
              <p className="mt-7 max-w-xl text-base sm:text-lg text-white/80 leading-relaxed animate-word-rise" style={{ animationDelay: '650ms' }}>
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
                    <button key={src} onClick={() => go(i)} className="relative h-1 w-8 rounded-full bg-white/25 overflow-hidden" aria-label={`Show photo ${i + 1}`}>
                      {i === active && (
                        <span key={cycle} className="absolute inset-0 bg-white origin-left" style={{ animation: `progress ${SLIDE_MS}ms linear forwards` }} />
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
        </div>

        {/* The words: navy layer, white letters, multiply → the photos show through the letters */}
        {!reduced && variant === 'words' && (
          <div
            ref={maskRef}
            aria-hidden="true"
            className="absolute inset-0 z-10 flex items-center justify-center bg-kfm-navy mix-blend-multiply pointer-events-none"
          >
            <p
              className="text-white font-extrabold uppercase text-center leading-[0.8] tracking-[-0.04em] text-[min(25vw,34svh)] animate-[pop-in_1.2s_cubic-bezier(0.16,1,0.3,1)_both]"
              onAnimationEnd={() => { geo.current = null; }}
            >
              Know
              <br />
              Jesus
              <span ref={dotRef} className="inline-block w-[0.18em] h-[0.18em] ml-[0.04em] rounded-full bg-white align-baseline" />
            </p>
          </div>
        )}

        {/* The window: KNOW · [photos] · JESUS. — the words part as the window opens */}
        {!reduced && variant === 'window' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-8 pointer-events-none text-white font-extrabold uppercase leading-[0.85] tracking-[-0.04em] text-[min(17vw,10svh)] lg:text-[min(8vw,17svh)] animate-[pop-in_1.2s_cubic-bezier(0.16,1,0.3,1)_both]"
          >
            <span ref={wordARef} className="block">Know</span>
            <div ref={gapRef} className="shrink-0" />
            <span ref={wordBRef} className="block">
              Jesus<span className="text-kfm-rose">.</span>
            </span>
          </div>
        )}

        {/* Intro caption + scroll cue (above the words, fades on first scroll) */}
        {!reduced && (
          <div ref={cueRef} className="absolute inset-x-0 bottom-0 z-20 pointer-events-none px-6 pb-28 lg:pb-10 flex flex-col items-center gap-4 text-center">
            <p className={`${variant === 'window' ? 'hidden lg:block' : ''} text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.28em] text-sky-200/90 animate-word-rise`} style={{ animationDelay: '500ms' }}>
              {BRAND.name} · {BRAND.city}
            </p>
            <span className="flex flex-col items-center gap-2 text-white/70 text-xs font-semibold animate-word-rise" style={{ animationDelay: '800ms' }}>
              Scroll to enter
              <span className="w-px h-10 bg-gradient-to-b from-white/70 to-transparent animate-pulse" />
            </span>
          </div>
        )}
      </section>
    </div>
  );
};
