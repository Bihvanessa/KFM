import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, ImagePlus, Search, Trash2, X, type LucideIcon } from 'lucide-react';
import { CHURCH_PHOTOS } from '@/lib/churchPhotos';
import { uploadFile, uploadProblem, type UploadPurpose } from '@/lib/upload';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/* ───────── Buttons (navy & white only) ───────── */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { Icon?: LucideIcon; size?: 'md' | 'sm' };

/** Main action: navy. */
export const PrimaryButton = ({ Icon, children, className, size = 'md', type = 'button', ...rest }: BtnProps) => (
  <button
    type={type}
    {...rest}
    className={cx(
      'btn-main inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all disabled:pointer-events-none disabled:opacity-50',
      size === 'md' ? 'h-12 px-6 text-sm' : 'h-10 px-4 text-[13px]',
      className,
    )}
  >
    {Icon && <Icon className="h-4 w-4" />}
    {children}
  </button>
);

/** Second action: white with an outline. */
export const SecondaryButton = ({ Icon, children, className, size = 'md', type = 'button', ...rest }: BtnProps) => (
  <button
    type={type}
    {...rest}
    className={cx(
      'inline-flex items-center justify-center gap-2 rounded-full bg-white font-semibold text-kfm-navy-ink ring-1 ring-slate-200 transition-all hover:ring-kfm-navy-ink active:scale-[.97] disabled:pointer-events-none disabled:opacity-50',
      size === 'md' ? 'h-12 px-6 text-sm' : 'h-10 px-4 text-[13px]',
      className,
    )}
  >
    {Icon && <Icon className="h-4 w-4" />}
    {children}
  </button>
);

/** Small round icon button with a visible label for screen readers and a tooltip. */
export const IconButton = ({
  Icon,
  label,
  tone = 'default',
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { Icon: LucideIcon; label: string; tone?: 'default' | 'danger' }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    {...rest}
    className={cx(
      'grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-40',
      tone === 'danger' ? 'text-slate-400 hover:bg-kfm-rose-soft hover:text-kfm-rose-hover' : 'text-slate-500 hover:bg-slate-100 hover:text-kfm-navy-ink',
      className,
    )}
  >
    <Icon className="h-[18px] w-[18px]" />
  </button>
);

/* ───────── On / off switch ───────── */
export const Toggle = ({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: ReactNode;
}) => (
  <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3.5 ring-1 ring-slate-200/70">
    <span>
      <span className="block text-sm font-semibold text-kfm-navy-ink">{label}</span>
      {hint && <span className="mt-0.5 block text-xs text-slate-500">{hint}</span>}
    </span>
    <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span
      className="dash-switch peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-kfm-blue"
      data-on={checked}
      aria-hidden="true"
    />
  </label>
);

/* ───────── Search box ───────── */
export const SearchField = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => (
  <label className="relative block w-full sm:w-72">
    <span className="sr-only">{placeholder}</span>
    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-11 w-full rounded-full border-0 bg-white pl-11 pr-4 text-sm text-kfm-navy-ink ring-1 ring-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-kfm-blue"
    />
  </label>
);

/* ───────── Shared behaviour for overlays: Escape closes, page doesn't scroll behind ───────── */
function useOverlay(open: boolean, onClose: () => void) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);
}

/* ───────── Side panel for add / edit forms ───────── */
export const Sheet = ({
  open,
  onClose,
  title,
  intro,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  /** Buttons pinned to the bottom of the panel */
  footer?: ReactNode;
  wide?: boolean;
}) => {
  useOverlay(open, onClose);
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>('input:not([type=hidden]), textarea, select')?.focus({ preventScroll: true });
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[70] flex justify-end" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="dash-fade absolute inset-0 bg-kfm-navy/40 backdrop-blur-[2px]" onClick={onClose} />
      <div
        ref={panel}
        className={cx(
          'dash-sheet relative mt-auto flex max-h-[92vh] w-full flex-col rounded-t-[26px] bg-white shadow-2xl sm:m-3 sm:max-h-none sm:rounded-[26px]',
          wide ? 'sm:max-w-3xl' : 'sm:max-w-xl',
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 pb-5 pt-6 sm:px-8">
          <div>
            <h2 id={titleId} className="font-display text-[1.7rem] leading-tight text-kfm-navy-ink">
              {title}
            </h2>
            {intro && <p className="mt-1 text-sm text-slate-500">{intro}</p>}
          </div>
          <IconButton Icon={X} label="Close" onClick={onClose} className="-mr-2 bg-slate-100" />
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 sm:px-8">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
};

/* ───────── "Are you sure?" box ───────── */
export const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel = 'Delete',
  danger = true,
  confirmDisabled = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children?: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  /** Keep the confirm button locked until something is done (e.g. the name typed in). */
  confirmDisabled?: boolean;
}) => {
  useOverlay(open, onClose);
  const titleId = useId();
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[80] grid place-items-center p-4" role="alertdialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="dash-fade absolute inset-0 bg-kfm-navy/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="dash-dialog relative w-full max-w-md rounded-[26px] bg-white p-7 shadow-2xl">
        {danger && (
          <span className="mb-5 grid h-12 w-12 place-items-center rounded-full bg-kfm-rose-soft text-kfm-rose-hover">
            <Trash2 className="h-5 w-5" />
          </span>
        )}
        <h2 id={titleId} className="font-display text-2xl leading-tight text-kfm-navy-ink">
          {title}
        </h2>
        {children && <div className="mt-2 text-[15px] leading-relaxed text-slate-500">{children}</div>}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <SecondaryButton onClick={onClose} autoFocus>
            Cancel
          </SecondaryButton>
          <PrimaryButton
            disabled={confirmDisabled}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </PrimaryButton>
        </div>
      </div>
    </div>,
    document.body,
  );
};

/* ───────── Press and hold to confirm (for serious actions that should never happen by one slip) ───────── */
export const HoldButton = ({
  onConfirm,
  children,
  Icon,
  ms = 1500,
  disabled,
}: {
  onConfirm: () => void;
  children: ReactNode;
  Icon?: LucideIcon;
  ms?: number;
  disabled?: boolean;
}) => {
  const [progress, setProgress] = useState(0);
  const raf = useRef(0);
  const start = useRef(0);
  const stop = () => {
    cancelAnimationFrame(raf.current);
    setProgress(0);
  };
  const begin = () => {
    if (disabled) return;
    start.current = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start.current) / ms, 1);
      setProgress(p);
      if (p >= 1) {
        setProgress(0);
        onConfirm();
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={begin}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={stop}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`${typeof children === 'string' ? children : 'Confirm'} (press and hold)`}
      className="relative inline-flex h-10 select-none items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-4 text-[13px] font-semibold text-kfm-rose-hover ring-1 ring-kfm-rose/40 transition-colors hover:ring-kfm-rose disabled:pointer-events-none disabled:opacity-50"
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-kfm-rose-soft" style={{ width: `${progress * 100}%` }} />
      {Icon && <Icon className="relative h-4 w-4" />}
      <span className="relative">{progress > 0 ? 'Keep holding…' : children}</span>
    </button>
  );
};

/* ───────── Photo picker: church photos or an upload ───────── */
const LIBRARY = CHURCH_PHOTOS; // fixed addresses, safe to save

export const PhotoPicker = ({
  value,
  onChange,
  purpose,
  aspect = 'aspect-[4/3]',
  library = true,
}: {
  value: string;
  /** Called with the photo's web address once it is safely uploaded (or a church photo is picked). */
  onChange: (src: string) => void;
  /** Which part of the dashboard this photo is for (decides the folder and who may upload). */
  purpose: UploadPurpose;
  aspect?: string;
  /** Offer the church-photo library (off for portraits of a specific person). */
  library?: boolean;
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [sending, setSending] = useState<{ preview: string; share: number } | null>(null);
  const [problem, setProblem] = useState('');

  const take = async (f?: File | null) => {
    if (!f || sending) return;
    const bad = uploadProblem(f);
    if (bad) return setProblem(bad);
    setProblem('');
    const preview = URL.createObjectURL(f);
    setSending({ preview, share: 0 });
    try {
      const up = await uploadFile(f, purpose, (share) => setSending({ preview, share }));
      onChange(up.url);
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'The photo could not be uploaded. Please try again.');
    } finally {
      URL.revokeObjectURL(preview);
      setSending(null);
    }
  };
  const shown = sending?.preview || value;

  return (
    <div className="space-y-3">
      {/* While uploading, this empty required box stops the form being saved with the old photo */}
      {sending && (
        <input
          required
          value=""
          onChange={() => {}}
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute h-px w-px opacity-0"
          onInvalid={(e) => e.currentTarget.setCustomValidity('Wait until the photo has finished uploading.')}
        />
      )}
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          take(e.dataTransfer.files?.[0]);
        }}
        className={cx(
          'group relative w-full overflow-hidden rounded-2xl bg-slate-50 ring-1 transition-all',
          aspect,
          dragging ? 'ring-2 ring-kfm-blue' : 'ring-slate-200 hover:ring-kfm-navy-ink',
        )}
      >
        {shown ? (
          <>
            <img src={shown} alt="Chosen" className={cx('h-full w-full object-cover', sending && 'opacity-60')} />
            {sending ? (
              <span className="absolute inset-x-3 bottom-3 rounded-full bg-white/95 px-4 py-2 text-[13px] font-semibold text-kfm-navy-ink shadow" role="status">
                Uploading… {Math.round(sending.share * 100)}%
                <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-slate-200">
                  <span className="block h-full rounded-full bg-kfm-navy-ink transition-[width]" style={{ width: `${Math.max(4, sending.share * 100)}%` }} />
                </span>
              </span>
            ) : (
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-[13px] font-semibold text-kfm-navy-ink shadow">
                <ImagePlus className="h-4 w-4" /> Change photo
              </span>
            )}
          </>
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-500">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-kfm-blue shadow-sm">
              <ImagePlus className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-kfm-navy-ink">Upload a photo</span>
            <span className="text-xs">or drag it here</span>
          </span>
        )}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {problem && (
        <p className="text-[13px] font-medium text-kfm-rose-hover" role="alert">
          {problem}
        </p>
      )}
      {value && !library && !sending && (
        <button type="button" onClick={() => onChange('')} className="text-xs font-semibold text-slate-500 hover:text-kfm-rose-hover">
          Remove photo
        </button>
      )}
      {library && (
        <>
      <p className="text-xs font-semibold text-slate-500">Or pick a church photo</p>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {LIBRARY.map((src) => (
          <button
            type="button"
            key={src}
            onClick={() => onChange(src)}
            aria-label="Use this photo"
            className={cx(
              'relative h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 transition-all',
              value === src ? 'ring-kfm-navy-ink' : 'ring-transparent hover:ring-slate-300',
            )}
          >
            <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
            {value === src && (
              <span className="absolute inset-0 grid place-items-center bg-kfm-navy/45 text-white">
                <Check className="h-5 w-5" strokeWidth={3} />
              </span>
            )}
          </button>
        ))}
      </div>
        </>
      )}
    </div>
  );
};

/* ───────── Shown under a form when something changed but isn't saved yet ───────── */
export const UnsavedNote = ({ dirty, saved }: { dirty: boolean; saved?: string }) => (
  <p className="flex items-center gap-2 text-[13px] text-slate-500">
    <span className={cx('h-2 w-2 rounded-full', dirty ? 'bg-amber-400' : 'bg-emerald-500')} />
    {dirty ? 'Changes not saved yet' : saved || 'Everything is saved'}
  </p>
);
