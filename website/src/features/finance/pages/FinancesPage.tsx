import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Download, FileSpreadsheet, Landmark, Lock, Pencil, Plus, Scale, Trash2, Wallet } from 'lucide-react';
import {
  can,
  EXPENSE_CATEGORIES,
  FINANCE_METHODS,
  INCOME_CATEGORIES,
  OPENING_BALANCE,
  type FinanceEntry,
  type FinanceKind,
  type Role,
} from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { EmptyState, Field, fieldCls, formatXAF, PageHeader, Panel, SegmentedTabs, StatCard, StatusPill, rise } from '@/features/dashboard/ui/kit';
import { downloadCsv, fmtDate, todayIso } from '@/features/dashboard/ui/format';
import { ConfirmDialog, IconButton, PrimaryButton, SearchField, SecondaryButton, Sheet } from '@/features/dashboard/ui/overlays';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
const xaf = (n: number) => `${n.toLocaleString('en-US')} XAF`;
const signed = (n: number) => `${n < 0 ? '−' : n > 0 ? '+' : ''}${xaf(Math.abs(n))}`;

/* Chart colours: church blue for money in, soft rose for money out (checked for colour-blind readers) */
const IN = '#1069A9';
const OUT = '#E04F5F';

const monthShort = (ym: string) => new Date(`${ym}-15T12:00:00`).toLocaleDateString('en-GB', { month: 'short' });
const monthLong = (ym: string) => new Date(`${ym}-15T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const lastMonths = (today: string, n: number) => {
  const [y, m] = today.split('-').map(Number);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(y!, m! - 1 - (n - 1 - i), 15);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
};

type Period = '1' | '3' | '6' | '12';
type Form = { id?: string; kind: FinanceKind; date: string; amount: string; category: string; party: string; method: string; reference: string; note: string };
const blank = (kind: FinanceKind, today: string): Form => ({
  kind,
  date: today,
  amount: '',
  category: kind === 'income' ? INCOME_CATEGORIES[1] : EXPENSE_CATEGORIES[0],
  party: '',
  method: FINANCE_METHODS[0],
  reference: '',
  note: '',
});

interface AppSlice {
  currentRole: Role;
  currentRoles: Role[];
  finance: FinanceEntry[];
  addFinance: (e: Omit<Form, 'id' | 'amount'> & { amount: number }) => Promise<unknown>;
  updateFinance: (id: string, e: Partial<Omit<Form, 'amount'>> & { amount?: number }) => Promise<unknown>;
  deleteFinance: (id: string) => Promise<unknown>;
}

/* ───────── Money in and out by month: two series, a legend, hover for exact figures ───────── */
const MonthlyChart = ({ months, ins, outs, highlight }: { months: string[]; ins: number[]; outs: number[]; highlight: Set<string> }) => {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...ins, ...outs, 1);
  // Round the top of the scale to a tidy figure just above the highest month (1.2M, 1.5M, 2M, 2.5M…)
  const mag = 10 ** Math.floor(Math.log10(max));
  const top = ([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((f) => f * mag >= max) ?? 10) * mag;
  const h = (v: number) => `${Math.max((v / top) * 100, v ? 1.5 : 0)}%`;

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: IN }} /> Money in
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: OUT }} /> Money out
        </span>
      </div>
      <div className="relative h-56" onMouseLeave={() => setHover(null)}>
        {[0.5, 1].map((f) => (
          <div key={f} className="absolute inset-x-0 border-t border-dashed border-slate-200" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -top-2.5 left-0 bg-white pr-2 text-[11px] text-slate-400">{formatXAF(top * f)}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end gap-1.5 border-b border-slate-200 pl-12 sm:gap-3">
          {months.map((m, i) => {
            const dim = !highlight.has(m);
            return (
              <button
                key={m}
                type="button"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${monthLong(m)}: money in ${xaf(ins[i] ?? 0)}, money out ${xaf(outs[i] ?? 0)}`}
                className={cx('relative flex h-full flex-1 items-end justify-center gap-[2px] focus:outline-none', hover === i && 'bg-slate-50')}
              >
                {hover === i && (
                  <span className="pointer-events-none absolute bottom-full z-10 mb-1 whitespace-nowrap rounded-xl bg-kfm-navy-ink px-3 py-2 text-left text-xs text-white shadow-lg">
                    <span className="block text-white/60">{monthLong(m)}</span>
                    <span className="block">In {xaf(ins[i] ?? 0)}</span>
                    <span className="block">Out {xaf(outs[i] ?? 0)}</span>
                    <span className="block font-semibold">Difference {signed((ins[i] ?? 0) - (outs[i] ?? 0))}</span>
                  </span>
                )}
                <span className={cx('block w-full max-w-[22px] rounded-t-[4px] transition-all duration-700', dim && 'opacity-35')} style={{ height: h(ins[i] ?? 0), background: IN }} />
                <span className={cx('block w-full max-w-[22px] rounded-t-[4px] transition-all duration-700', dim && 'opacity-35')} style={{ height: h(outs[i] ?? 0), background: OUT }} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-2 flex gap-1.5 pl-12 sm:gap-3">
        {months.map((m) => (
          <span key={m} className={cx('flex-1 text-center text-[11px] sm:text-xs', highlight.has(m) ? 'font-semibold text-kfm-navy-ink' : 'text-slate-400')}>
            {monthShort(m)}
          </span>
        ))}
      </div>
    </div>
  );
};

/** One list of categories with a bar each (single series, so one colour). */
const ByCategory = ({ rows, total, colour, empty }: { rows: { category: string; amount: number }[]; total: number; colour: string; empty: string }) =>
  rows.length === 0 ? (
    <p className="py-6 text-center text-sm text-slate-500">{empty}</p>
  ) : (
    <ul className="space-y-3.5">
      {rows.map((r) => (
        <li key={r.category}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-semibold text-kfm-navy-ink">{r.category}</span>
            <span className="whitespace-nowrap tabular-nums text-slate-600">
              {xaf(r.amount)} <span className="text-slate-400">· {Math.round((r.amount / total) * 100)}%</span>
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(r.amount / rows[0]!.amount) * 100}%`, background: colour }} />
          </div>
        </li>
      ))}
    </ul>
  );

const totalsBy = (list: FinanceEntry[]) =>
  Object.entries(list.reduce<Record<string, number>>((acc, e) => ({ ...acc, [e.category]: (acc[e.category] ?? 0) + e.amount }), {}))
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

/** Treasurer: every franc in and out, with monthly reports. The Lead Pastor can read it. */
export const FinancesPage = () => {
  const app = useApp() as unknown as AppSlice;
  const canEdit = can(app.currentRoles, 'finance.manage');
  const today = todayIso();
  const entries = app.finance ?? [];

  const [period, setPeriod] = useState<Period>('1');
  const [kind, setKind] = useState<'all' | FinanceKind>('all');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [form, setForm] = useState<Form | null>(null);
  const [toDelete, setToDelete] = useState<FinanceEntry | null>(null);
  const [saving, setSaving] = useState(false);

  // Quick actions on the overview open the form straight away (?new=income / ?new=expense)
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    const k = params.get('new');
    if (canEdit && (k === 'income' || k === 'expense')) {
      setForm(blank(k, today));
      setParams({}, { replace: true });
    }
  }, [params, canEdit, today, setParams]);

  const periodMonths = useMemo(() => lastMonths(today, Number(period)), [today, period]);
  const chartMonths = useMemo(() => lastMonths(today, Math.max(6, Number(period))), [today, period]);
  const inMonths = (ms: string[]) => entries.filter((e) => e.category !== OPENING_BALANCE && ms.includes(e.date.slice(0, 7)));

  const current = inMonths(periodMonths);
  const incomes = current.filter((e) => e.kind === 'income');
  const expenses = current.filter((e) => e.kind === 'expense');
  const moneyIn = incomes.reduce((s, e) => s + e.amount, 0);
  const moneyOut = expenses.reduce((s, e) => s + e.amount, 0);
  const balance = entries.reduce((s, e) => s + (e.kind === 'income' ? e.amount : -e.amount), 0);
  const monthIn = chartMonths.map((m) => inMonths([m]).filter((e) => e.kind === 'income').reduce((s, e) => s + e.amount, 0));
  const monthOut = chartMonths.map((m) => inMonths([m]).filter((e) => e.kind === 'expense').reduce((s, e) => s + e.amount, 0));
  const inByCat = totalsBy(incomes);
  const outByCat = totalsBy(expenses);

  const periodLabel = period === '1' ? monthLong(periodMonths[0]!) : `${monthShort(periodMonths[0]!)} – ${monthLong(periodMonths[periodMonths.length - 1]!)}`;

  // The records list shows the same period (opening balances included, so they can be corrected)
  const periodRecords = entries.filter((e) => periodMonths.includes(e.date.slice(0, 7)));
  const q = query.trim().toLowerCase();
  const list = periodRecords.filter(
    (e) =>
      (kind === 'all' || e.kind === kind) &&
      (category === 'All' || e.category === category) &&
      (!q || [e.party, e.category, e.method, e.reference, e.note].some((v) => v?.toLowerCase().includes(q))),
  );
  const shown = showAll ? list : list.slice(0, 15);
  const categories = [...new Set(periodRecords.filter((e) => kind === 'all' || e.kind === kind).map((e) => e.category))].sort();

  const stats = [
    { label: 'Money in', value: moneyIn, unit: 'XAF', format: formatXAF, hint: `${incomes.length} record${incomes.length === 1 ? '' : 's'} · ${periodLabel}`, Icon: ArrowDownLeft },
    { label: 'Money out', value: moneyOut, unit: 'XAF', format: formatXAF, hint: `${expenses.length} record${expenses.length === 1 ? '' : 's'} · ${periodLabel}`, Icon: ArrowUpRight },
    {
      label: 'Difference',
      value: `${moneyIn - moneyOut < 0 ? '−' : ''}${formatXAF(Math.abs(moneyIn - moneyOut))}`,
      unit: 'XAF',
      hint: moneyIn >= moneyOut ? 'More came in than went out' : 'More went out than came in',
      Icon: Scale,
    },
    { label: 'Recorded balance', value: `${balance < 0 ? '−' : ''}${formatXAF(Math.abs(balance))}`, unit: 'XAF', hint: 'Everything recorded so far', Icon: Landmark },
  ];

  const fileTag = `${periodMonths[0]}${period === '1' ? '' : `-to-${periodMonths[periodMonths.length - 1]}`}`;
  const recordRow = (e: FinanceEntry) => [
    e.date,
    e.kind === 'income' ? 'In' : 'Out',
    e.category,
    e.party,
    e.method,
    e.reference,
    e.kind === 'income' ? e.amount : -e.amount,
    e.recordedBy,
    e.note,
  ];
  const recordHead = ['Date', 'In / out', 'Category', 'From / paid to', 'Method', 'Reference', 'Amount (XAF)', 'Recorded by', 'Note'];

  const exportRecords = () => downloadCsv(`kfm-finance-records-${fileTag}.csv`, [recordHead, ...list.map(recordRow)]);

  /** The report for the church committee: summary, month by month, by category, then every record. */
  const exportReport = () =>
    downloadCsv(`kfm-finance-report-${fileTag}.csv`, [
      ['KFM Global finance report', periodLabel],
      ['Prepared on', fmtDate(today)],
      [],
      ['Summary', 'XAF'],
      ['Money in', moneyIn],
      ['Money out', moneyOut],
      ['Difference', moneyIn - moneyOut],
      ['Recorded balance (all records to date)', balance],
      [],
      ['Month', 'Money in', 'Money out', 'Difference'],
      ...periodMonths.map((m) => {
        const i = inMonths([m]).filter((e) => e.kind === 'income').reduce((s, e) => s + e.amount, 0);
        const o = inMonths([m]).filter((e) => e.kind === 'expense').reduce((s, e) => s + e.amount, 0);
        return [monthLong(m), i, o, i - o];
      }),
      [],
      ['Money in by category', 'XAF', 'Share'],
      ...inByCat.map((r) => [r.category, r.amount, `${Math.round((r.amount / moneyIn) * 100)}%`]),
      [],
      ['Money out by category', 'XAF', 'Share'],
      ...outByCat.map((r) => [r.category, r.amount, `${Math.round((r.amount / moneyOut) * 100)}%`]),
      [],
      recordHead,
      ...[...periodRecords].sort((a, b) => a.date.localeCompare(b.date)).map(recordRow),
    ]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form || !(Number(form.amount) > 0)) return;
    const { id, ...rest } = form;
    const data = { ...rest, amount: Math.round(Number(form.amount)) };
    setSaving(true);
    const res = id ? await app.updateFinance(id, data) : await app.addFinance(data);
    setSaving(false);
    if (res) setForm(null);
  };

  const cats = form?.kind === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={canEdit ? 'Treasury' : "Lead Pastor's view"}
        title="Finances"
        intro={
          canEdit
            ? 'Record every offering, tithe and gift that comes in, and every payment that goes out. The reports add themselves up.'
            : 'The church finances as the Treasurer records them: money in, money out and the balance. You can read and download, not change.'
        }
        actions={
          canEdit && (
            <>
              <SecondaryButton Icon={ArrowUpRight} onClick={() => setForm(blank('expense', today))}>
                Record money out
              </SecondaryButton>
              <PrimaryButton Icon={Plus} onClick={() => setForm(blank('income', today))}>
                Record money in
              </PrimaryButton>
            </>
          )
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
            { value: '12', label: '12 months' },
          ]}
        />
        <SecondaryButton size="sm" Icon={FileSpreadsheet} onClick={exportReport} disabled={periodRecords.length === 0}>
          Download report (Excel)
        </SecondaryButton>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} stat={s} index={i + 2} />
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel {...rise(6)} title="Month by month" action={<span className="text-xs text-slate-400">Last {chartMonths.length} months · XAF</span>}>
          <MonthlyChart months={chartMonths} ins={monthIn} outs={monthOut} highlight={new Set(periodMonths)} />
          {/* The same figures as a table, for exact amounts and screen readers */}
          <div className="mt-6 overflow-x-auto border-t border-slate-100 pt-4">
            <table className="w-full min-w-[18rem] text-[13px] sm:text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400">
                  <th className="py-1.5 font-semibold">Month</th>
                  <th className="py-1.5 text-right font-semibold">In</th>
                  <th className="py-1.5 text-right font-semibold">Out</th>
                  <th className="py-1.5 text-right font-semibold">Difference</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {chartMonths.map((m, i) => (
                  <tr key={m} className={cx('border-t border-slate-100', !periodMonths.includes(m) && 'text-slate-400')}>
                    <td className="py-1.5">{monthShort(m)} {m.slice(0, 4)}</td>
                    <td className="py-1.5 text-right">{(monthIn[i] ?? 0).toLocaleString('en-US')}</td>
                    <td className="py-1.5 text-right">{(monthOut[i] ?? 0).toLocaleString('en-US')}</td>
                    <td className="py-1.5 text-right font-semibold">{signed((monthIn[i] ?? 0) - (monthOut[i] ?? 0)).replace(' XAF', '')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel {...rise(7)} title="Money in by category" action={<span className="text-xs text-slate-400">{periodLabel}</span>}>
            <ByCategory rows={inByCat} total={moneyIn} colour={IN} empty="Nothing recorded as coming in." />
          </Panel>
          <Panel {...rise(8)} title="Money out by category" action={<span className="text-xs text-slate-400">{periodLabel}</span>}>
            <ByCategory rows={outByCat} total={moneyOut} colour={OUT} empty="Nothing recorded as going out." />
          </Panel>
        </div>
      </div>

      <Panel {...rise(9)} bodyClassName="p-0">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedTabs
              label="Which records"
              value={kind}
              onChange={(v) => {
                setKind(v);
                setCategory('All');
              }}
              tabs={[
                { value: 'all', label: 'All', count: periodRecords.length },
                { value: 'income', label: 'Money in', count: periodRecords.filter((e) => e.kind === 'income').length },
                { value: 'expense', label: 'Money out', count: periodRecords.filter((e) => e.kind === 'expense').length },
              ]}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Category" className={cx(fieldCls, 'h-11 !w-auto py-0')} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="All">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <SearchField value={query} onChange={setQuery} placeholder="Search name, receipt, note" />
            <IconButton Icon={Download} label="Download these records (Excel)" onClick={exportRecords} disabled={list.length === 0} className="ring-1 ring-slate-200" />
          </div>
        </div>

        {list.length === 0 ? (
          <EmptyState
            Icon={Wallet}
            title={periodRecords.length === 0 ? `Nothing recorded for ${periodLabel}` : 'No records match'}
            action={
              canEdit && periodRecords.length === 0 ? (
                <PrimaryButton Icon={Plus} onClick={() => setForm(blank('income', today))}>
                  Record money in
                </PrimaryButton>
              ) : undefined
            }
          >
            {canEdit && entries.length === 0 ? `Starting out? Record what the church already has as "${OPENING_BALANCE}" so the balance is right.` : undefined}
          </EmptyState>
        ) : (
          <>
            <ul className="divide-y divide-slate-100">
              {shown.map((e) => (
                <li key={e.id} className="flex items-start gap-3 px-4 py-3.5 sm:items-center sm:gap-4 sm:px-5">
                  <span
                    className="hidden h-9 w-9 shrink-0 place-items-center rounded-full sm:grid"
                    style={{ background: e.kind === 'income' ? '#F0F7FC' : '#FDEDEF', color: e.kind === 'income' ? IN : '#CB4352' }}
                    aria-hidden="true"
                  >
                    {e.kind === 'income' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="flex min-w-0 items-center gap-2 font-semibold text-kfm-navy-ink">
                        <span className="sm:truncate">{e.category}</span>
                        {e.online && <StatusPill tone="blue">Online</StatusPill>}
                      </p>
                      <p className={cx('shrink-0 whitespace-nowrap font-semibold tabular-nums', e.kind === 'income' ? 'text-kfm-navy-ink' : 'text-kfm-rose-hover')}>
                        {e.kind === 'income' ? '+' : '−'}
                        {xaf(e.amount)}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[13px] text-slate-500">
                      {[fmtDate(e.date), e.party && (e.kind === 'income' ? `from ${e.party}` : `to ${e.party}`), e.method, e.reference && `No. ${e.reference}`].filter(Boolean).join(' · ')}
                    </p>
                    {e.note && <p className="mt-0.5 truncate text-xs text-slate-400">{e.note}</p>}
                  </div>
                  {canEdit && !e.online && (
                    <div className="flex shrink-0 items-center">
                      <IconButton
                        Icon={Pencil}
                        label="Edit this record"
                        onClick={() => setForm({ id: e.id, kind: e.kind, date: e.date, amount: String(e.amount), category: e.category, party: e.party, method: e.method, reference: e.reference, note: e.note })}
                      />
                      <IconButton Icon={Trash2} tone="danger" label="Delete this record" className="hidden sm:grid" onClick={() => setToDelete(e)} />
                    </div>
                  )}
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
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Only the Treasurer records and changes the finances; the Lead Pastor can read them. Every change is written to the activity log. Online gifts are added once the payment is confirmed.
      </p>

      {/* ── Record / edit ── */}
      <Sheet
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.id ? 'Edit record' : form?.kind === 'expense' ? 'Record money out' : 'Record money in'}
        intro={form?.kind === 'expense' ? 'A payment made by the church: rent, bills, equipment, support…' : 'Offerings and tithes counted at a service, gifts, partnership and other money received.'}
        footer={
          <>
            {form?.id && (
              <SecondaryButton
                Icon={Trash2}
                onClick={() => {
                  const e = entries.find((x) => x.id === form.id);
                  if (e) setToDelete(e);
                }}
              >
                Delete
              </SecondaryButton>
            )}
            <PrimaryButton type="submit" form="finance-form" disabled={!form || !(Number(form.amount) > 0) || saving}>
              {form?.id ? 'Save changes' : 'Save'}
            </PrimaryButton>
          </>
        }
      >
        {form && (
          <form id="finance-form" onSubmit={submit} className="space-y-5">
            {!form.id && (
              <SegmentedTabs
                label="Money in or out"
                value={form.kind}
                onChange={(k) => setForm({ ...form, kind: k, category: blank(k, today).category })}
                tabs={[
                  { value: 'income', label: 'Money in' },
                  { value: 'expense', label: 'Money out' },
                ]}
              />
            )}
            <div className="grid grid-cols-2 gap-3 sm:gap-5 [&>*]:min-w-0">
              <Field label="Amount (XAF)" htmlFor="f-amount">
                <input id="f-amount" required type="number" min={1} step={1} inputMode="numeric" className={fieldCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="50000" />
              </Field>
              <Field label="Date" htmlFor="f-date">
                <input id="f-date" required type="date" max={today} className={`${fieldCls} min-w-0`} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </Field>
            </div>
            <Field label="Category" htmlFor="f-cat">
              <select id="f-cat" className={fieldCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {!(cats as readonly string[]).includes(form.category) && <option>{form.category}</option>}
                {cats.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label={form.kind === 'expense' ? 'Paid to' : 'Received from'} hint="optional" htmlFor="f-party">
              <input
                id="f-party"
                className={fieldCls}
                value={form.party}
                onChange={(e) => setForm({ ...form, party: e.target.value })}
                placeholder={form.kind === 'expense' ? 'e.g. ENEO, the landlord, the sound engineer' : 'e.g. Sunday 1st service, or the giver’s name'}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="How" htmlFor="f-method">
                <select id="f-method" className={fieldCls} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
                  {!(FINANCE_METHODS as readonly string[]).includes(form.method) && <option>{form.method}</option>}
                  {FINANCE_METHODS.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </Field>
              <Field label="Receipt or transaction no." hint="optional" htmlFor="f-ref">
                <input id="f-ref" className={fieldCls} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
              </Field>
            </div>
            <Field label="Note" hint="optional" htmlFor="f-note">
              <textarea id="f-note" rows={3} className={fieldCls} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Anything the committee should know" />
            </Field>
            {Number(form.amount) > 0 && (
              <p className="text-sm text-slate-500">
                You are recording {xaf(Math.round(Number(form.amount)))} {form.kind === 'expense' ? 'going out' : 'coming in'}.
              </p>
            )}
          </form>
        )}
      </Sheet>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          const ok = await app.deleteFinance(toDelete.id);
          if (ok) setForm(null);
        }}
        title="Delete this record?"
      >
        {toDelete && `${toDelete.kind === 'income' ? 'Money in' : 'Money out'} of ${xaf(toDelete.amount)} (${toDelete.category}, ${fmtDate(toDelete.date)}) will be removed from the reports. This is written to the activity log.`}
      </ConfirmDialog>
    </div>
  );
};
