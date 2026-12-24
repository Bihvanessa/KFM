import { useState } from 'react';
import { BookOpen, ChevronDown } from 'lucide-react';
import type { Devotional } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Reveal } from '@/components/ui/Reveal';

/** Today's date in Cameroon (WAT) as YYYY-MM-DD. */
const watToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Douala' });
const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

/** The newest devotional Pastoral Care switched on for the website, from its own day onwards. */
export const publicDevotional = (all: Devotional[], today = watToday()) =>
  all
    .filter((d) => d.showOnWebsite && d.status === 'published' && d.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date))[0];

/**
 * "Daily word" on the homepage. Shows nothing at all unless Pastoral Care has switched on
 * "Show on the public website" for a published devotional.
 */
export const DailyWord = () => {
  const { devotionals = [] } = useApp() as { devotionals?: Devotional[] };
  const d = publicDevotional(devotionals);
  const [open, setOpen] = useState(false);
  if (!d) return null;

  const paragraphs = d.content.split(/\n{2,}/).filter(Boolean);
  const long = paragraphs.length > 1 || d.content.length > 320;

  return (
    <section className="py-14 sm:py-20" aria-labelledby="daily-word-title">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <Reveal>
          <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] text-kfm-blue">
            <BookOpen className="w-4 h-4" />
            Daily word · {fmt(d.date)}
          </p>
        </Reveal>
        <Reveal delay={80}>
          <article className="mt-5 rounded-[26px] bg-white p-7 sm:p-10 ring-1 ring-slate-200/80">
            <h2 id="daily-word-title" className="font-display text-[1.9rem] sm:text-[2.4rem] leading-tight text-kfm-navy-ink">
              {d.title}
            </h2>
            {d.passage && <p className="mt-2 text-[15px] font-semibold text-kfm-navy-ink">{d.passage}</p>}
            <div id="daily-word-body" className={`mt-5 space-y-4 text-[16px] sm:text-[17px] leading-[1.8] text-slate-700 ${!open && long ? 'line-clamp-4' : ''}`}>
              {(open ? paragraphs : paragraphs.slice(0, 1)).map((p, i) => (
                <p key={i} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-500">— {d.author}</p>
              {long && (
                <button
                  type="button"
                  onClick={() => setOpen((v) => !v)}
                  aria-expanded={open}
                  aria-controls="daily-word-body"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-kfm-navy-ink hover:text-kfm-blue"
                >
                  {open ? 'Show less' : 'Read it all'}
                  <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
};
