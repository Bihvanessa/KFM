import { Megaphone } from 'lucide-react';
import type { Announcement } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Reveal } from '@/components/ui/Reveal';

/** Today's date in Cameroon (WAT) as YYYY-MM-DD. */
const watToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Douala' });
const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const PRIO = { High: 0, Medium: 1, Low: 2 } as const;

/** Announcements a worker has chosen to show publicly, and only between their start and end dates. */
export const publicNotices = (all: Announcement[], today = watToday()) =>
  all
    .filter((a) => a.showOnWebsite && a.status === 'active' && a.startDate <= today && a.endDate >= today)
    .sort((a, b) => PRIO[a.priority] - PRIO[b.priority] || b.startDate.localeCompare(a.startDate));

/**
 * "Church notices" on the homepage. Shows nothing at all unless the Secretariat has switched
 * on "Show on the public website" for at least one current announcement.
 */
export const PublicNotices = () => {
  const { announcements = [] } = useApp() as { announcements?: Announcement[] };
  const notices = publicNotices(announcements).slice(0, 3);
  if (notices.length === 0) return null;

  return (
    <section className="py-6 sm:py-8" aria-labelledby="notices-title">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] text-kfm-blue">
            <Megaphone className="w-4 h-4" />
            <span id="notices-title">Church notices</span>
          </p>
        </Reveal>
        <div className={`mt-5 grid gap-4 ${notices.length > 1 ? 'md:grid-cols-2' : ''} ${notices.length > 2 ? 'lg:grid-cols-3' : ''}`}>
          {notices.map((n, i) => (
            <Reveal key={n.id} delay={i * 80} className="h-full">
              <article className="h-full rounded-[22px] bg-white p-6 sm:p-7 ring-1 ring-slate-200/80 transition-shadow duration-500 hover:shadow-xl hover:shadow-kfm-navy/5">
                {n.priority === 'High' && (
                  <span className="inline-block mb-3 px-3 py-1 rounded-full bg-kfm-navy-ink text-white text-[11px] font-bold uppercase tracking-[0.14em]">Important</span>
                )}
                <h3 className="font-display text-[1.35rem] sm:text-[1.5rem] leading-snug font-semibold text-kfm-navy-ink">{n.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{n.message}</p>
                <p className="mt-4 text-[13px] text-slate-400">Until {fmt(n.endDate)}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
