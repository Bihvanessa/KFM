/**
 * Shared button effects for the public site (styles live in index.css under "Buttons").
 *
 *  - .btn-sweep   (main rose buttons)      — a soft beam of light passes across on hover.
 *  - .btn-beam    (special: Watch live, featured event) — light travels round the border.
 *  - SwapContent  (secondary outline buttons) — fills from the centre; the arrow jumps to the front.
 *  - SubmitButton (forms)                  — shrinks to a spinner while sending, then "Sent ✓".
 *  - GiveButton   (giving)                 — Processing → Confirm on your phone → Thank you.
 *  - DownloadButton (sermon audio)         — fills like a progress bar, then "Downloaded".
 *
 * Effects adapted from Uiverse.io (MIT) and Uilora, restyled in KFM colours.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ArrowRight, Check, Download, Heart, Loader2, Smartphone } from 'lucide-react';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

/* ───────────── Secondary: arrow swap ───────────── */

/** Put inside an element with `btn-swap` + `btn-swap--light` (on dark) or `btn-swap--ink` (on light). */
export const SwapContent = ({ children }: { children: ReactNode }) => (
  <>
    <span className="swap-dot" aria-hidden="true" />
    <ArrowRight className="swap-a swap-a2" aria-hidden="true" />
    <span className="swap-text">{children}</span>
    <ArrowRight className="swap-a swap-a1" aria-hidden="true" />
  </>
);

/* ───────────── Stateful buttons ───────────── */

/** Cross-fading labels: only the one whose key matches `state` is shown. */
const States = ({ state, items }: { state: string; items: Record<string, ReactNode> }) => (
  <>
    {Object.entries(items).map(([k, node]) => (
      <span key={k} className={cx('sb-st', k === state && 'is-on')} aria-hidden={k !== state}>
        {node}
      </span>
    ))}
  </>
);

export type SubmitStatus = 'idle' | 'busy' | 'done';

/**
 * Runs a form submission with the button animation:
 * busy (at least ~0.9s so it reads as "sending") → done (~1s) → `then()` (e.g. show the thank-you panel).
 */
export function useSubmitStatus() {
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const run = useCallback(async (action: () => unknown, then?: () => void) => {
    setStatus('busy');
    try {
      await Promise.all([Promise.resolve().then(action), wait(900)]);
    } catch (err) {
      setStatus('idle');
      throw err;
    }
    setStatus('done');
    await wait(1000);
    then?.();
    setStatus('idle');
  }, []);
  return [status, run] as const;
}

/** Smoothly animates a button's width between states (CSS can't transition from `auto`). */
function useMorphWidth(ref: RefObject<HTMLButtonElement | null>, collapsed: boolean, enabled: boolean) {
  const natural = useRef(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    if (collapsed) {
      natural.current = el.offsetWidth;
      el.style.width = `${natural.current}px`;
      void el.offsetWidth; // commit the start width before shrinking
      el.style.width = `${el.offsetHeight}px`;
    } else if (natural.current) {
      el.style.width = `${natural.current}px`;
      const t = setTimeout(() => (el.style.width = ''), 400);
      return () => clearTimeout(t);
    }
  }, [collapsed, enabled, ref]);
}

export const SubmitButton = ({
  status,
  children,
  doneLabel = 'Sent',
  shrink = true,
  className,
}: {
  status: SubmitStatus;
  children: ReactNode;
  doneLabel?: string;
  /** Shrink into a round spinner while sending (turn off for full-width buttons). */
  shrink?: boolean;
  className?: string;
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  useMorphWidth(ref, status === 'busy', shrink);
  return (
    <button
      ref={ref}
      type="submit"
      disabled={status !== 'idle'}
      aria-busy={status === 'busy'}
      data-s={status}
      className={cx('sb sb-submit btn-sweep', shrink && 'sb-shrink', className)}
    >
      <States
        state={status}
        items={{
          idle: <>{children} <ArrowRight className="w-4 h-4 sb-arrow" /></>,
          busy: <><Loader2 className="w-5 h-5 animate-spin" /><span className="sr-only">Sending…</span></>,
          done: <><Check className="w-5 h-5" strokeWidth={3} /> {doneLabel}</>,
        }}
      />
    </button>
  );
};

export type GiveStatus = 'idle' | 'busy' | 'phone' | 'done';

export const GiveButton = ({ status, amount, disabled, className }: { status: GiveStatus; amount: number; disabled?: boolean; className?: string }) => (
  <button
    type="submit"
    disabled={disabled || status !== 'idle'}
    aria-busy={status !== 'idle' && status !== 'done'}
    data-s={status}
    className={cx('sb sb-give', className)}
  >
    <States
      state={status}
      items={{
        idle: <><Heart className="w-5 h-5" /> Give {amount.toLocaleString('en-US')} XAF</>,
        busy: <><Loader2 className="w-5 h-5 animate-spin" /> Processing</>,
        phone: <><Smartphone className="w-5 h-5 sb-buzz" /> Confirm on your phone</>,
        done: <><Check className="w-5 h-5" strokeWidth={3} /> Thank you!</>,
      }}
    />
    <span className="sr-only" aria-live="polite">
      {status === 'busy' ? 'Processing your gift' : status === 'phone' ? 'Please confirm the payment on your phone' : status === 'done' ? 'Thank you, your gift was received' : ''}
    </span>
  </button>
);

/** Starts the download straight away, and shows progress → "Downloaded" on the button. */
export const DownloadButton = ({
  onDownload,
  label = 'Download MP3',
  variant = 'pill',
  tone = 'ink',
  ariaLabel,
  className,
}: {
  onDownload: () => void;
  label?: string;
  variant?: 'pill' | 'icon';
  /** ink = on light backgrounds, light = on dark backgrounds */
  tone?: 'ink' | 'light';
  ariaLabel?: string;
  className?: string;
}) => {
  const [s, setS] = useState<'idle' | 'busy' | 'done'>('idle');
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const click = () => {
    if (s !== 'idle') return;
    onDownload();
    setS('busy');
    timers.current.push(window.setTimeout(() => setS('done'), 1600), window.setTimeout(() => setS('idle'), 3400));
  };
  const icon = variant === 'icon';
  return (
    <button
      type="button"
      onClick={click}
      aria-label={ariaLabel}
      data-s={s}
      className={cx('sb sb-dl', icon ? 'sb-dl--icon' : 'sb-dl--pill', tone === 'light' ? 'sb-dl--light' : 'sb-dl--ink', className)}
    >
      <span className="sb-dl-bar" aria-hidden="true" />
      <States
        state={s}
        items={{
          idle: <><Download className="w-4 h-4" />{!icon && ` ${label}`}</>,
          busy: <><Loader2 className="w-4 h-4 animate-spin" />{!icon && ' Downloading'}</>,
          done: <><Check className="w-4 h-4" strokeWidth={3} />{!icon && ' Downloaded'}</>,
        }}
      />
    </button>
  );
};
