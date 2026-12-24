import { useMemo, useState, type FormEvent } from 'react';
import { Coins, Download, HandCoins, Lock, Plus, Receipt, TrendingDown, TrendingUp, Users } from 'lucide-react';
import type { Donation } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { EmptyState, Field, fieldCls, formatXAF, PageHeader, Panel, SegmentedTabs, StatCard, StatusPill, rise } from '@/features/dashboard/ui/kit';
import { downloadCsv, fmtDate, todayIso } from '@/features/dashboard/ui/format';
import { PrimaryButton, SearchField, SecondaryButton, Sheet } from '@/features/dashboard/ui/overlays';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
const FUNDS = ['Tithe', 'Offering', 'Building Fund', 'Missions & Outreach', 'Charity & Needy Relief'];
const HAND_METHODS = ['Cash (recorded by hand)', 'Bank deposit (recorded by hand)'];
const xaf = (n: number) => `${n.toLocaleString('en-US')} XAF`;

/** "2026-12" → "Dec" / "December 2026" */
const monthShort = (ym: string) => new Date(`${ym}-15T12:00:00`).toLocaleDateString('en-GB', { month: 'short' });
const monthLong = (ym: string) => new Date(`${ym}-15T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const lastMonths = (today: string, n: number) => {
  const d = new Date(`${today.slice(0, 7)}-15T12:00:00`);
  return Array.from({ length: n }, (_, i) => {
    const m = new Date(d);
    m.setMonth(d.getMonth() - (n - 1 - i));
    return m.toISOString().slice(0, 7);
  });
};

type Period = '1' | '3' | '6';
interface AppSlice {
  donations: Donation[];
  addDonation: (d: Partial<Donation>) => void;
}

/* ───────── Monthly giving: one series, so one colour and no legend; hover shows the exact figure ───────── */
const MonthlyChart = ({ months, totals, highlight }: { months: string[]; totals: number[]; highlight: Set<string> }) => {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...totals, 1);
  // Round the top of the scale to a tidy figure so the guide lines read well
  const step = 10 ** Math.floor(Math.log10(max));
  const top = Math.ceil(max / step) * step;
  const guides = [0.5, 1].map((f) => top * f);

  return (
    <div>
      <div className="relative h-56" onMouseLeave={() => setHover(null)}>
        {guides.map((g) => (
          <div key={g} className="absolute inset-x-0 border-t border-dashed border-slate-200" style={{ bottom: `${(g / top) * 100}%` }}>
            <span className="absolute -top-2.5 left-0 bg-white pr-2 text-[11px] text-slate-400">{formatXAF(g)}</span>
          </div>
        ))}
        <div className="absolute inset-0 bottom-0 flex items-end gap-2 pl-12 sm:gap-4">
          {totals.map((t, i) => {
            const on = hover === i;
            const inPeriod = highlight.has(months[i]);
            return (
              <button
                key={months[i]}
                type="button"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${monthLong(months[i])}: ${xaf(t)}`}
                className="group relative flex h-full flex-1 items-end justify-center focus:outline-none"
              >
                {on && (
                  <span className="pointer-events-none absolute z-10 -translate-y-2 whitespace-nowrap rounded-xl bg-kfm-navy-ink px-3 py-2 text-left text-xs text-white shadow-lg" style={{ bottom: `${Math.max((t / top) * 100, 4)}%` }}>
                    <span className="block text-white/60">{monthLong(months[i])}</span>
                    <span className="block font-semibold">{xaf(t)}</span>
                  </span>
                )}
                <span
                  className={cx(
                    'block w-full max-w-[56px] rounded-t-[4px] transition-all duration-700 ease-out',
                    inPeriod ? 'bg-kfm-navy-ink' : 'bg-kfm-navy-ink/25',
                    on && 'opacity-80',
                  )}
                  style={{ height: `${Math.max((t / top) * 100, t ? 2 : 0)}%` }}
                />
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-2 flex gap-2 pl-12 sm:gap-4">
        {months.map((m) => (
          <span key={m} className={cx('flex-1 text-center text-xs', highlight.has(m) ? 'font-semibold text-kfm-navy-ink' : 'text-slate-400')}>
            {monthShort(m)}
          </span>
        ))}
      </div>
    </div>
  );
};

/** Lead Pastor: giving at a glance, by month and by fund, with the full list. */
export const DonationsSummaryPage = () => {
  const app = useApp() as unknown as AppSlice;
  const today = todayIso();
  const [period, setPeriod] = useState<Period>('1');
  const [fundFilter, setFundFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [form, setForm] = useState<{ donorName: string; amount: string; purpose: string; paymentMethod: string; date: string } | null>(null);

  const ok = useMemo(() => app.donations.filter((d) => d.status === 'Completed' || d.status === 'Audited'), [app.donations]);
  const months6 = useMemo(() => lastMonths(today, 6), [today]);
  const periodMonths = months6.slice(-Number(period));
  const prevMonths = lastMonths(today, Number(period) * 2).slice(0, Number(period));
  const inMonths = (list: Donation[], ms: string[]) => list.filter((d) => ms.includes(d.date.slice(0, 7)));

  const current = inMonths(ok, periodMonths);
  const previous = inMonths(ok, prevMonths);
  const total = current.reduce((s, d) => s + d.amount, 0);
  const prevTotal = previous.reduce((s, d) => s + d.amount, 0);
  const change = prevTotal ? Math.round(((total - prevTotal) / prevTotal) * 100) : null;
  const givers = new Set(current.filter((d) => d.donorName !== 'Anonymous').map((d) => d.donorName)).size;
  const monthly = months6.map((m) => ok.filter((d) => d.date.startsWith(m)).reduce((s, d) => s + d.amount, 0));

  const byFund = FUNDS.map((f) => ({ fund: f, amount: current.filter((d) => d.purpose === f).reduce((s, d) => s + d.amount, 0) }))
    .concat([{ fund: 'Other', amount: current.filter((d) => !FUNDS.includes(d.purpose)).reduce((s, d) => s + d.amount, 0) }])
    .filter((f) => f.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const fundMax = Math.max(...byFund.map((f) => f.amount), 1);

  const byMethod = Object.entries(
    current.reduce<Record<string, number>>((acc, d) => {
      const k = d.paymentMethod.includes('by hand') ? 'Recorded by hand' : d.paymentMethod;
      acc[k] = (acc[k] ?? 0) + d.amount;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const q = query.trim().toLowerCase();
  const list = current.filter((d) => (fundFilter === 'All' || d.purpose === fundFilter) && (!q || [d.donorName, d.purpose, d.paymentMethod].some((v) => v.toLowerCase().includes(q))));
  const shown = showAll ? list : list.slice(0, 12);
  const periodLabel = period === '1' ? monthLong(periodMonths[0]) : `${monthShort(periodMonths[0])} – ${monthLong(periodMonths[periodMonths.length - 1])}`;

  const stats = [
    {
      label: 'Total given',
      value: total,
      unit: 'XAF',
      format: formatXAF,
      hint: change === null ? periodLabel : `${change >= 0 ? 'Up' : 'Down'} ${Math.abs(change)}% on the period before`,
      Icon: change !== null && change < 0 ? TrendingDown : TrendingUp,
    },
    { label: 'Gifts', value: current.length, hint: periodLabel, Icon: Receipt },
    { label: 'Average gift', value: current.length ? Math.round(total / current.length) : 0, unit: 'XAF', format: formatXAF, hint: 'Per gift', Icon: Coins },
    { label: 'Named givers', value: givers, hint: 'Not counting anonymous gifts', Icon: Users },
  ];

  const exportList = () =>
    downloadCsv(`kfm-giving-${periodMonths[0]}${period === '1' ? '' : `-to-${periodMonths[periodMonths.length - 1]}`}.csv`, [
      ['Date', 'Giver', 'Fund', 'Method', 'Amount (XAF)', 'Status', 'Reference'],
      ...list.map((d) => [d.date, d.donorName, d.purpose, d.paymentMethod, d.amount, d.status, d.id]),
    ]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form || !(Number(form.amount) > 0)) return;
    app.addDonation({ ...form, amount: Number(form.amount), date: `${form.date} 12:00` });
    setForm(null);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Lead Pastor's Office"
        title="Giving & Finances"
        intro="Tithes, offerings and gifts to each fund. Online gifts arrive by themselves; Sunday offerings can be recorded by hand."
        actions={
          <PrimaryButton Icon={Plus} onClick={() => setForm({ donorName: '', amount: '', purpose: 'Offering', paymentMethod: HAND_METHODS[0], date: today })}>
            Record an offering
          </PrimaryButton>
        }
      />

      <div {...rise(1)} className="dash-rise flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          label="Period"
          value={period}
          onChange={(v) => {
            setPeriod(v);
            setShowAll(false);
          }}
          tabs={[
            { value: '1', label: 'This month' },
            { value: '3', label: '3 months' },
            { value: '6', label: '6 months' },
          ]}
        />
        <p className="text-sm text-slate-500">{periodLabel}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} stat={s} index={i + 2} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel {...rise(6)} title="Giving by month" action={<span className="text-xs text-slate-400">Last 6 months · XAF</span>}>
          <MonthlyChart months={months6} totals={monthly} highlight={new Set(periodMonths)} />
          {/* The same figures as a small table, for exact amounts and screen readers */}
          <dl className="mt-6 grid grid-cols-3 gap-x-4 gap-y-3 border-t border-slate-100 pt-5 sm:grid-cols-6">
            {months6.map((m, i) => (
              <div key={m}>
                <dt className="whitespace-nowrap text-xs text-slate-400">{monthShort(m)} {m.slice(0, 4)}</dt>
                <dd className="mt-0.5 text-sm font-semibold tabular-nums text-kfm-navy-ink">{formatXAF(monthly[i] ?? 0)}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel {...rise(7)} title="By fund" action={<span className="text-xs text-slate-400">{periodLabel}</span>}>
          {byFund.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No gifts in this period.</p>
          ) : (
            <ul className="space-y-4">
              {byFund.map((f) => (
                <li key={f.fund}>
                  <button
                    type="button"
                    onClick={() => setFundFilter(fundFilter === f.fund ? 'All' : f.fund)}
                    className="w-full text-left"
                    aria-pressed={fundFilter === f.fund}
                    title="Show only this fund in the list below"
                  >
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className={cx('font-semibold', fundFilter === f.fund ? 'text-kfm-blue' : 'text-kfm-navy-ink')}>{f.fund}</span>
                      <span className="tabular-nums text-slate-600">
                        {xaf(f.amount)} <span className="text-slate-400">· {Math.round((f.amount / total) * 100)}%</span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-kfm-navy-ink transition-all duration-700" style={{ width: `${(f.amount / fundMax) * 100}%` }} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {byMethod.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">How people gave</p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {byMethod.map(([m, a]) => (
                  <li key={m} className="flex justify-between gap-3">
                    <span className="text-slate-600">{m}</span>
                    <span className="tabular-nums text-kfm-navy-ink">{xaf(a)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>
      </div>

      <Panel {...rise(8)} bodyClassName="p-0">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-semibold text-kfm-navy-ink">All gifts</h2>
            <p className="text-sm text-slate-500">
              {list.length} gift{list.length === 1 ? '' : 's'} · {xaf(list.reduce((s, d) => s + d.amount, 0))}
              {fundFilter !== 'All' && (
                <>
                  {' '}
                  in {fundFilter} ·{' '}
                  <button type="button" onClick={() => setFundFilter('All')} className="font-semibold text-kfm-blue">
                    show all funds
                  </button>
                </>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Fund" className={cx(fieldCls, 'h-11 !w-auto py-0')} value={fundFilter} onChange={(e) => setFundFilter(e.target.value)}>
              <option value="All">All funds</option>
              {FUNDS.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
            <SearchField value={query} onChange={setQuery} placeholder="Search giver or method" />
            <SecondaryButton size="sm" Icon={Download} onClick={exportList} disabled={list.length === 0}>
              Download (Excel)
            </SecondaryButton>
          </div>
        </div>

        {list.length === 0 ? (
          <EmptyState Icon={HandCoins} title="No gifts match" />
        ) : (
          <>
            <ul className="divide-y divide-slate-100">
              {shown.map((d) => (
                <li key={d.id} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-kfm-navy-ink">{d.donorName}</p>
                    <p className="text-[13px] text-slate-500 sm:truncate">
                      {d.purpose} · {d.paymentMethod} · {fmtDate(d.date)}
                    </p>
                  </div>
                  {d.paymentMethod.includes('by hand') && (
                    <span className="hidden sm:inline-flex">
                      <StatusPill tone="neutral">By hand</StatusPill>
                    </span>
                  )}
                  <p className="shrink-0 font-semibold tabular-nums text-kfm-navy-ink">{xaf(d.amount)}</p>
                </li>
              ))}
            </ul>
            {list.length > shown.length && (
              <div className="border-t border-slate-100 p-4 text-center">
                <SecondaryButton size="sm" onClick={() => setShowAll(true)}>
                  Show all {list.length}
                </SecondaryButton>
              </div>
            )}
          </>
        )}
      </Panel>

      <p className="flex items-start gap-2 text-[13px] text-slate-500">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Only the Lead Pastor's Office can see giving. Online gifts are checked with Fapshi on the server before they are counted.
      </p>

      <Sheet
        open={!!form}
        onClose={() => setForm(null)}
        title="Record an offering"
        intro="For cash collected at a service or money paid straight into the church account."
        footer={
          <PrimaryButton type="submit" form="give-form" disabled={!form || !(Number(form.amount) > 0)}>
            Save
          </PrimaryButton>
        }
      >
        {form && (
          <form id="give-form" onSubmit={submit} className="space-y-5">
            <Field label="From" htmlFor="g-from">
              <input id="g-from" required className={fieldCls} value={form.donorName} onChange={(e) => setForm({ ...form, donorName: e.target.value })} placeholder="e.g. Sunday offering, 1st service" />
            </Field>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 [&>*]:min-w-0">
              <Field label="Amount (XAF)" htmlFor="g-amount">
                <input id="g-amount" required type="number" min={1} step={1} inputMode="numeric" className={fieldCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="50000" />
              </Field>
              <Field label="Date" htmlFor="g-date">
                <input id="g-date" required type="date" max={today} className={`${fieldCls} min-w-0`} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </Field>
            </div>
            <Field label="Fund" htmlFor="g-fund">
              <select id="g-fund" className={fieldCls} value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })}>
                {FUNDS.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </Field>
            <Field label="How it was received" htmlFor="g-method">
              <select id="g-method" className={fieldCls} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                {HAND_METHODS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </Field>
            {Number(form.amount) > 0 && <p className="text-sm text-slate-500">You are recording {xaf(Number(form.amount))}.</p>}
          </form>
        )}
      </Sheet>
    </div>
  );
};
