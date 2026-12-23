import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Eye, EyeOff, MailCheck } from 'lucide-react';
import { BRAND, DEPARTMENTS, ROLES } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { SubmitButton, useSubmitStatus } from '@/components/ui/buttons';
import { TEAM_NAME } from '@/features/dashboard/nav';
import { Avatar, Field, fieldCls, SegmentedTabs } from '@/features/dashboard/ui/kit';
import logoImg from '@/assets/logo.jpeg';
import photo from '@/assets/im3.jpeg';

type Tab = 'signin' | 'request';

export const LoginPage = () => {
  const { loginWorker, loginAsDemoRole, registerWorker, isAuthenticated, workers } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('signin');

  // Sign in
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState('');
  const [status, run] = useSubmitStatus();

  // Request access
  const [req, setReq] = useState({ name: '', email: '', phone: '', department: DEPARTMENTS.MEDIA as string, desiredRole: 'Department Worker', notes: '' });
  const [reqStatus, runReq] = useSubmitStatus();
  const [requested, setRequested] = useState<{ name: string; department: string } | null>(null);
  const [reqError, setReqError] = useState('');

  if (isAuthenticated && status === 'idle') return <Navigate to="/dashboard" replace />;

  const signIn = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setPending('');
    run(
      () => {
        const res = loginWorker(email, password);
        if (!res.success) throw res;
      },
      () => navigate('/dashboard'),
    ).catch((res: { pending?: boolean; message: string }) => (res.pending ? setPending(res.message) : setError(res.message)));
  };

  const requestAccess = (e: FormEvent) => {
    e.preventDefault();
    setReqError('');
    runReq(
      () => {
        const res = registerWorker(req);
        if (!res.success) throw res;
      },
      () => setRequested({ name: req.name, department: req.department }),
    ).catch((res: { message: string }) => setReqError(res.message));
  };

  const demo = (role: string) => {
    if (loginAsDemoRole(role)) navigate('/dashboard');
  };
  const demoAccounts = Object.values(ROLES)
    .map((r) => workers.find((w: any) => w.role === r && w.status === 'Active'))
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#F3F6FA] p-3">
      <div className="grid min-h-[calc(100vh-24px)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* Photo panel */}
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

        {/* Form */}
        <main className="flex flex-col rounded-[22px] bg-white px-5 py-6 ring-1 ring-slate-200/70 sm:px-10 lg:px-14">
          <div className="flex items-center justify-between">
            <Link to="/" className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-kfm-navy-ink">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to the website
            </Link>
            <img src={logoImg} alt="" className="h-10 w-10 rounded-full object-cover lg:hidden" />
          </div>

          <div className="mx-auto my-auto w-full max-w-[440px] py-10">
            <div className="dash-rise">
              <h2 className="font-display text-[2.4rem] leading-[1.05] text-kfm-navy-ink">{tab === 'signin' ? 'Welcome back.' : 'Join a team.'}</h2>
              <p className="mt-2 text-[15px] text-slate-500">
                {tab === 'signin' ? 'Sign in with the email your team leader registered.' : 'Ask for an account. The system admin approves every request.'}
              </p>
            </div>

            <SegmentedTabs<Tab>
              label="Sign in or request access"
              className="dash-rise mt-7 w-full [&>button]:flex-1 [&>button]:justify-center"
              value={tab}
              onChange={(t) => {
                setTab(t);
                setError('');
                setPending('');
              }}
              tabs={[
                { value: 'signin', label: 'Sign in' },
                { value: 'request', label: 'Request access' },
              ]}
            />

            {tab === 'signin' ? (
              <form onSubmit={signIn} className="dash-rise mt-7 space-y-5" style={{ ['--i' as any]: 1 }}>
                {error && <p className="rounded-2xl bg-kfm-rose-soft px-4 py-3 text-sm font-medium text-kfm-rose-hover">{error}</p>}
                {pending && (
                  <div className="flex gap-3 rounded-2xl bg-[#FBF3E2] px-4 py-3 text-sm text-[#7A5510]">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{pending}</p>
                  </div>
                )}
                <Field label="Email" htmlFor="email">
                  <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@kfmchurch.org" className={fieldCls} />
                </Field>
                <Field label="Password" htmlFor="password" hint="Sample data: any password works">
                  <div className="relative">
                    <input
                      id="password"
                      type={showPw ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Your password"
                      className={`${fieldCls} pr-12`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((s) => !s)}
                      className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-kfm-navy-ink"
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </Field>
                <SubmitButton status={status} doneLabel="Welcome" shrink={false} className="w-full">
                  Sign in
                </SubmitButton>
              </form>
            ) : requested ? (
              <div className="dash-rise mt-7 rounded-[22px] bg-[#F3F6FA] p-7 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-kfm-navy-ink text-white">
                  <MailCheck className="h-6 w-6" />
                </span>
                <p className="mt-4 font-display text-2xl text-kfm-navy-ink">Request sent</p>
                <p className="mt-2 text-sm text-slate-500">
                  Thank you, {requested.name.split(' ')[0]}. Once the system admin approves you for {requested.department}, you can sign in.
                </p>
                <button
                  onClick={() => {
                    setRequested(null);
                    setTab('signin');
                  }}
                  className="btn-main mt-6 inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold"
                >
                  Back to sign in
                </button>
              </div>
            ) : (
              <form onSubmit={requestAccess} className="dash-rise mt-7 space-y-4" style={{ ['--i' as any]: 1 }}>
                {reqError && <p className="rounded-2xl bg-kfm-rose-soft px-4 py-3 text-sm font-medium text-kfm-rose-hover">{reqError}</p>}
                <Field label="Full name" htmlFor="r-name">
                  <input id="r-name" required value={req.name} onChange={(e) => setReq({ ...req, name: e.target.value })} placeholder="e.g. Marie Ebong" className={fieldCls} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Email" htmlFor="r-email">
                    <input id="r-email" type="email" required value={req.email} onChange={(e) => setReq({ ...req, email: e.target.value })} placeholder="you@email.com" className={fieldCls} />
                  </Field>
                  <Field label="WhatsApp number" htmlFor="r-phone">
                    <input id="r-phone" type="tel" required value={req.phone} onChange={(e) => setReq({ ...req, phone: e.target.value })} placeholder="+237 6xx xxx xxx" className={fieldCls} />
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Department" htmlFor="r-dept">
                    <select id="r-dept" value={req.department} onChange={(e) => setReq({ ...req, department: e.target.value })} className={fieldCls}>
                      {Object.values(DEPARTMENTS)
                        .filter((d) => d !== DEPARTMENTS.ADMIN)
                        .map((d) => (
                          <option key={d}>{d}</option>
                        ))}
                    </select>
                  </Field>
                  <Field label="Position" htmlFor="r-role">
                    <select id="r-role" value={req.desiredRole} onChange={(e) => setReq({ ...req, desiredRole: e.target.value })} className={fieldCls}>
                      <option>Department Worker</option>
                      <option value="Assistant Leader">Assistant leader</option>
                      <option value="Department Leader">Department leader</option>
                    </select>
                  </Field>
                </div>
                <Field label="How you serve" htmlFor="r-notes" hint="Optional">
                  <textarea id="r-notes" rows={2} value={req.notes} onChange={(e) => setReq({ ...req, notes: e.target.value })} placeholder="A line about your experience" className={`${fieldCls} resize-none`} />
                </Field>
                <SubmitButton status={reqStatus} doneLabel="Sent" shrink={false} className="w-full">
                  Send request
                </SubmitButton>
              </form>
            )}

            {/* Sample-data phase: one-click access for each role */}
            {tab === 'signin' && (
              <div className="dash-rise mt-10" style={{ ['--i' as any]: 2 }}>
                <div className="flex items-center gap-4">
                  <span className="h-px flex-1 bg-slate-200" />
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Or preview a team</p>
                  <span className="h-px flex-1 bg-slate-200" />
                </div>
                <ul className="mt-4 divide-y divide-slate-100 rounded-[20px] ring-1 ring-slate-200/80">
                  {demoAccounts.map((w: any) => (
                    <li key={w.id}>
                      <button onClick={() => demo(w.role)} className="group flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors first:rounded-t-[20px] last:rounded-b-[20px] hover:bg-slate-50">
                        <Avatar name={w.name} photo={w.photo} size={38} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-kfm-navy-ink">{w.name}</span>
                          <span className="block text-xs text-slate-500">{TEAM_NAME[w.role as keyof typeof TEAM_NAME]}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-kfm-navy-ink" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
