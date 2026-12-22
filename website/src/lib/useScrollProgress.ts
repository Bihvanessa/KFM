import { useEffect, type RefObject } from 'react';

type Mode =
  /** The element is a tall track with a sticky child: 0 when its top reaches the viewport top, 1 when its bottom reaches the viewport bottom. */
  | 'pin'
  /** A normal element: 0 when its top enters at the bottom of the screen, 1 when its bottom leaves at the top. */
  | 'through';

const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

/**
 * Writes scroll progress (0 → 1) into the CSS variable `--p` on `ref`'s element, so children can
 * animate with `calc(var(--p) * …)` without React re-rendering. Passive listener + one rAF per frame.
 * With prefers-reduced-motion it leaves `--p` at 0. `onProgress` runs on every update (keep it cheap).
 */
export const useScrollProgress = (
  ref: RefObject<HTMLElement | null>,
  mode: Mode = 'pin',
  onProgress?: (p: number) => void,
) => {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const measure = () => {
      frame = 0;
      if (reduce.matches) {
        el.style.setProperty('--p', '0');
        onProgress?.(0);
        return;
      }
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p =
        mode === 'pin'
          ? clamp(-r.top / Math.max(r.height - vh, 1))
          : clamp((vh - r.top) / (vh + r.height));
      el.style.setProperty('--p', p.toFixed(4));
      onProgress?.(p);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduce.addEventListener('change', schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduce.removeEventListener('change', schedule);
    };
    // onProgress is intentionally read once per effect; pass a stable function.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, mode]);
};
