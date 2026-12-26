import { useEffect, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Download, History, Lock, ShieldCheck } from 'lucide-react';
import { can, type Role, type SystemLog } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { api, ApiError } from '@/lib/api';
import { Avatar, EmptyState, PageHeader, Panel, SegmentedTabs, Skeleton, StatusPill, rise } from '@/features/dashboard/ui/kit';
import { downloadCsv, fmtDate } from '@/features/dashboard/ui/format';
import { SearchField, SecondaryButton } from '@/features/dashboard/ui/overlays';

interface Entry {
  id: string;
  user: string;
  role: string;
  action: string;
  entity: string;
  description: string;
  timestamp: string;
}

const toDate = (t: string) => new Date(t.includes('T') ? t : t.replace(' ', 'T'));
const dayKey = (t: string) => toDate(t).toLocaleDateString('en-CA');
const dayLabel = (key: string) => {
  const today = new Date().toLocaleDateString('en-CA');
  const y = new Date(Date.now() - 864e5).toLocaleDateString('en-CA');
  return key === today ? 'Today' : key === y ? 'Yesterday' : fmtDate(key);
};
const timeOf = (t: string) => toDate(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/** Waits until typing pauses before searching the server. */
const useDebounced = (value: string, ms = 350) => {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
};

const LogList = ({ entries }: { entries: Entry[] }) => {
  const days: [string, Entry[]][] = [];
  for (const e of entries) {
    const k = dayKey(e.timestamp);
    const last = days[days.length - 1];
    if (last && last[0] === k) last[1].push(e);
    else days.push([k, [e]]);
  }
  return (
    <div>
      {days.map(([k, list]) => (
        <section key={k}>
          <h3 className="sticky top-0 z-[1] border-b border-slate-100 bg-white/95 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-slate-400 backdrop-blur">{dayLabel(k)}</h3>
          <ul className="divide-y divide-slate-100">
            {list.map((e) => (
              <li key={e.id} className="flex gap-3 px-4 py-3.5 sm:gap-4 sm:px-5">
                <span className="w-11 shrink-0 pt-0.5 text-xs tabular-nums text-slate-400">{timeOf(e.timestamp)}</span>
                <Avatar name={e.user} size={32} className="hidden sm:grid" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-600">
                    <span className="font-semibold text-kfm-navy-ink">{e.user}</span> · {e.action}
                    {e.entity && !/^sign[- ]?in$/i.test(e.entity) && <span className="text-kfm-navy-ink"> · {e.entity}</span>}
                  </p>
                  {e.description && <p className="mt-0.5 break-words text-[13px] text-slate-500">{e.description.replace(/::ffff:/g, '')}</p>}
                </div>
                <span className="hidden shrink-0 md:inline-flex">
                  <StatusPill tone="neutral">{e.role}</StatusPill>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

/** System Admin and Lead Pastor: who did what, and when. Read-only. */
export const LogsPage = () => {
  const app = useApp() as unknown as { currentRoles: Role[]; logs: SystemLog[] };
  const isAdmin = can(app.currentRoles, 'workers.manage');
  const [tab, setTab] = useState<'accounts' | 'content'>(isAdmin ? 'accounts' : 'content');
  const [query, setQuery] = useState('');
  const q = useDebounced(query.trim());

  const server = useInfiniteQuery({
    queryKey: ['logs', q],
    queryFn: ({ pageParam }) =>
      api<{ logs: Entry[]; next: string | null }>(`/logs?limit=50${q ? `&q=${encodeURIComponent(q)}` : ''}${pageParam ? `&before=${encodeURIComponent(pageParam)}` : ''}`),
    initialPageParam: '' as string,
    getNextPageParam: (last) => last.next ?? undefined,
    enabled: tab === 'accounts',
  });
  const serverEntries = server.data?.pages.flatMap((p) => p.logs) ?? [];

  const lq = query.trim().toLowerCase();
  const contentEntries: Entry[] = [...app.logs]
    .sort((a, b) => toDate(b.timestamp).getTime() - toDate(a.timestamp).getTime())
    .filter((l) => !lq || [l.user, l.action, l.entity, l.description].some((v) => v?.toLowerCase().includes(lq)))
    .map((l) => ({ ...l, role: String(l.role) }));

  const entries = tab === 'accounts' ? serverEntries : contentEntries;
  const exportList = () =>
    downloadCsv(`kfm-activity-${tab}-${new Date().toLocaleDateString('en-CA')}.csv`, [
      ['When', 'Who', 'Role', 'Action', 'What', 'Details'],
      ...entries.map((e) => [toDate(e.timestamp).toLocaleString('en-GB'), e.user, e.role, e.action, e.entity, e.description]),
    ]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={isAdmin ? 'System Admin' : "Lead Pastor's Office"}
        title="Activity Logs"
        intro="Who did what, and when. Entries can't be edited or deleted by anyone."
        actions={
          <SecondaryButton Icon={Download} onClick={exportList} disabled={entries.length === 0}>
            Download (Excel)
          </SecondaryButton>
        }
      />

      <Panel {...rise(1)} bodyClassName="p-0">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="overflow-x-auto">
            <SegmentedTabs
              label="Which activity"
              value={tab}
              onChange={setTab}
              tabs={[
                { value: 'accounts', label: <>Sign-ins<span className="hidden sm:inline">&nbsp;&amp; accounts</span></> },
                { value: 'content', label: <><span className="sm:hidden">Content</span><span className="hidden sm:inline">Website content</span></> },
              ]}
            />
          </div>
          <SearchField value={query} onChange={setQuery} placeholder="Search name, action or details" />
        </div>

        {tab === 'content' && (
          <p className="flex items-start gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3 text-[13px] text-slate-500">
            <History className="mt-0.5 h-4 w-4 shrink-0" />
            Changes to sermons, events and other content made in this browser. They move to the server, like sign-ins, once content is saved there.
          </p>
        )}

        {tab === 'accounts' && server.isLoading ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : tab === 'accounts' && server.isError ? (
          <EmptyState Icon={ShieldCheck} title="Could not load the log" action={<SecondaryButton onClick={() => server.refetch()}>Try again</SecondaryButton>}>
            {server.error instanceof ApiError ? server.error.message : 'Please try again.'}
          </EmptyState>
        ) : entries.length === 0 ? (
          <EmptyState Icon={History} title={query ? 'Nothing matches your search' : 'Nothing recorded yet'} />
        ) : (
          <div className="max-h-[70vh] overflow-y-auto">
            <LogList entries={entries} />
            {tab === 'accounts' && server.hasNextPage && (
              <div className="border-t border-slate-100 p-4 text-center">
                <SecondaryButton size="sm" onClick={() => server.fetchNextPage()} disabled={server.isFetchingNextPage}>
                  {server.isFetchingNextPage ? 'Loading…' : 'Show older'}
                </SecondaryButton>
              </div>
            )}
          </div>
        )}
      </Panel>

      <p className="flex items-start gap-2 text-[13px] text-slate-500">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Only the System Admin and the Lead Pastor's Office can see this log. Private details such as counselling notes are never written to it.
      </p>
    </div>
  );
};
