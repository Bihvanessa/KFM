import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * On navigation: scroll to the `#hash` target if the URL has one (e.g. /#appointment),
 * otherwise jump to the top of the new page.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      // Pages load on demand, so keep looking for the target for a moment.
      // Photos and church news arriving above it can push the target down, so keep it in view
      // for a few seconds, and stop as soon as the visitor scrolls themselves.
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0;
      let t;
      let stopped = false;
      const stop = () => {
        stopped = true;
      };
      const events = ['wheel', 'touchstart', 'keydown', 'mousedown'];
      events.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));
      const keep = (left) => {
        if (stopped || left <= 0) return;
        const el = document.getElementById(id); // look again: a loading placeholder may have been swapped
        if (el && Math.abs(el.getBoundingClientRect().top) > 80) el.scrollIntoView({ behavior: 'auto', block: 'start' });
        t = setTimeout(() => keep(left - 1), 250);
      };
      const go = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          t = setTimeout(() => keep(16), 900);
        } else if (++tries < 30) t = setTimeout(go, 100);
      };
      t = setTimeout(go, 60);
      return () => {
        clearTimeout(t);
        events.forEach((e) => window.removeEventListener(e, stop));
      };
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
}
