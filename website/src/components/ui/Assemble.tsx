import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

// One shared, passive scroll listener for every <Assemble> on the page.
const subs = new Set<() => void>();
let ticking = false;
const run = () => {
  ticking = false;
  subs.forEach((f) => f());
};
const onScroll = () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(run);
  }
};
const subscribe = (f: () => void) => {
  if (subs.size === 0) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }
  subs.add(f);
  f();
  return () => {
    subs.delete(f);
    if (subs.size === 0) {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    }
  };
};

const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

interface AssembleProps {
  children: ReactNode;
  className?: string;
  /** Start offset in px (negative x = from the left, positive y = from below). */
  x?: number;
  y?: number;
  /** Start rotation in degrees. */
  rotate?: number;
  /** Start scale. */
  scale?: number;
  /** 0–1: how much later than its neighbours this piece starts moving. */
  delay?: number;
}

/**
 * Scroll-linked "everything comes together": the piece starts scattered (offset, tilted, faded) and
 * glides into place as it scrolls up the screen — from entering at the bottom to ~half-way up.
 * Scrolling back reverses it. The outer box never moves (so measuring is stable); only the inner one
 * is transformed. Styles live in index.css (.assemble). Reduced motion: shown in place.
 */
export const Assemble = ({ children, className = '', x = 0, y = 0, rotate = 0, scale = 1, delay = 0 }: AssembleProps) => {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      i.style.setProperty('--t', '1');
      return;
    }
    return subscribe(() => {
      const vh = window.innerHeight;
      const top = o.getBoundingClientRect().top;
      const t = clamp((vh - top) / (vh * 0.5) - delay);
      i.style.setProperty('--t', t.toFixed(3));
    });
  }, [delay]);

  return (
    <div ref={outer} className={className}>
      <div
        ref={inner}
        className="assemble h-full"
        style={{ '--ax': `${x}px`, '--ay': `${y}px`, '--ar': `${rotate}deg`, '--as': scale } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
};
