import type { ReactNode } from 'react';
import { Check } from 'lucide-react';

/** Same field look as the Contact page form (public website). */
export const inputCls =
  'w-full h-12 px-4 rounded-md border border-slate-300 bg-white text-[15px] text-kfm-navy-ink outline-none transition-all duration-200 focus:border-kfm-navy-ink focus:ring-4 focus:ring-kfm-blue/10';

export const Field = ({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) => (
  <div>
    <label htmlFor={htmlFor} className="block mb-2 text-[15px] font-semibold text-kfm-navy-ink">
      {label} {required ? <span className="font-normal text-slate-500">(required)</span> : hint && <span className="font-normal text-slate-500">({hint})</span>}
    </label>
    {children}
    {error && <p className="mt-1.5 text-sm text-kfm-rose font-medium">{error}</p>}
  </div>
);

/** A row of round choice buttons (one can be picked). */
export function Choices<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-[15px] font-semibold text-kfm-navy-ink">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            type="button"
            key={o.value}
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`min-h-11 px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
              value === o.value ? 'bg-kfm-navy-ink text-white' : 'bg-kfm-ice text-kfm-navy-ink hover:bg-slate-200'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Shown in place of a form after it was sent. */
export const ThankYou = ({ title, children, again, onAgain }: { title: string; children: ReactNode; again: string; onAgain: () => void }) => (
  <div className="rounded-[24px] bg-kfm-ice/70 p-10 text-center" role="status">
    <span className="mx-auto w-16 h-16 rounded-full bg-kfm-blue text-white flex items-center justify-center animate-pop-in">
      <Check className="w-8 h-8" strokeWidth={3} />
    </span>
    <h3 className="mt-6 text-3xl font-semibold text-kfm-navy-ink">{title}</h3>
    <div className="mt-3 text-slate-600 leading-relaxed max-w-md mx-auto">{children}</div>
    <button type="button" onClick={onAgain} className="mt-7 font-semibold text-kfm-blue link-underline">
      {again}
    </button>
  </div>
);

/** Small blue eyebrow line used above headings. */
export const Eyebrow = ({ children, light }: { children: ReactNode; light?: boolean }) => (
  <p className={`flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] ${light ? 'text-sky-300' : 'text-kfm-blue'}`}>
    <span className={`w-10 h-px ${light ? 'bg-sky-300' : 'bg-kfm-blue'}`} /> {children}
  </p>
);
