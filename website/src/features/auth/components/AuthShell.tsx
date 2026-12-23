import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Eye, EyeOff } from 'lucide-react';
import { BRAND, ROLES } from '@kfm/shared';
import { TEAM_NAME } from '@/features/dashboard/nav';
import { fieldCls } from '@/features/dashboard/ui/kit';
import logoImg from '@/assets/logo.jpeg';
import photo from '@/assets/im3.jpeg';

/** Split screen used by every sign-in screen: church photo on the left, the form on the right. */
export const AuthShell = ({ children, back = { to: '/', label: 'Back to the website' } }: { children: ReactNode; back?: { to: string; label: string } }) => (
  <div className="min-h-screen bg-[#F3F6FA] p-3">
    <div className="grid min-h-[calc(100vh-24px)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden overflow-hidden rounded-[22px] bg-kfm-navy-ink text-white lg:flex lg:flex-col">
        <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-kfm-navy via-kfm-navy/70 to-kfm-navy/20" />
        <div className="relative flex items-center gap-3 p-8">
          <img src={logoImg} alt="" className="h-12 w-12 rounded-full bg-white object-cover" />
          <div>
            <p className="font-bold leading-tight">{BRAND.abbreviation} Global</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">Workers' Dashboard</p>
          </div>
        </div>
        <div className="relative mt-auto p-10 xl:p-14">
          <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white/60">
            <span className="h-px w-8 bg-white/40" /> For the teams who serve
          </p>
          <h1 className="mt-4 max-w-md font-display text-5xl leading-[1.02] xl:text-6xl">Everything the church runs on, in one place.</h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/65">
            Sermons, events, giving, appointments and the people who serve. Each team sees what it looks after.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {Object.values(ROLES).map((r) => (
              <li key={r} className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/80 ring-1 ring-white/10 backdrop-blur">
                {TEAM_NAME[r]}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="flex flex-col rounded-[22px] bg-white px-5 py-6 ring-1 ring-slate-200/70 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between">
          <Link to={back.to} className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-kfm-navy-ink">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> {back.label}
          </Link>
          <img src={logoImg} alt="" className="h-10 w-10 rounded-full object-cover lg:hidden" />
        </div>
        <div className="mx-auto my-auto w-full max-w-[440px] py-10">{children}</div>
      </main>
    </div>
  </div>
);

export const AuthHeading = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="dash-rise">
    <h2 className="font-display text-[2.4rem] leading-[1.05] text-kfm-navy-ink">{title}</h2>
    {children && <p className="mt-2 text-[15px] leading-relaxed text-slate-500">{children}</p>}
  </div>
);

export const FormError = ({ children }: { children: ReactNode }) =>
  children ? (
    <p role="alert" className="rounded-2xl bg-kfm-rose-soft px-4 py-3 text-sm font-medium text-kfm-rose-hover">
      {children}
    </p>
  ) : null;

/** Password box with a show/hide eye (big tap target for phones). */
export const PasswordInput = ({
  id,
  value,
  onChange,
  autoComplete,
  placeholder = 'Your password',
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: 'current-password' | 'new-password';
  placeholder?: string;
}) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        required
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${fieldCls} pr-12`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-kfm-navy-ink"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
};

/** Live checklist under a new password, in plain words. */
export const PasswordChecklist = ({ password, confirm }: { password: string; confirm: string }) => {
  const rules = [
    { ok: password.length >= 8, label: 'At least 8 characters' },
    { ok: password.length > 0 && password === confirm, label: 'Both boxes match' },
  ];
  return (
    <ul className="space-y-1.5 text-[13px]">
      {rules.map((r) => (
        <li key={r.label} className={`flex items-center gap-2 transition-colors ${r.ok ? 'text-[#17805A]' : 'text-slate-400'}`}>
          <span className={`grid h-4 w-4 place-items-center rounded-full transition-colors ${r.ok ? 'bg-[#17805A] text-white' : 'bg-slate-200'}`}>
            {r.ok && <Check className="h-3 w-3" strokeWidth={3} />}
          </span>
          {r.label}
        </li>
      ))}
      <li className="pl-6 text-slate-400">Tip: a short sentence is easy to remember and hard to guess.</li>
    </ul>
  );
};
