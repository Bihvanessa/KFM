import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarPlus, Clock, MapPin, Users, Wifi } from 'lucide-react';
import { SERVICE_TIMES, type ChurchEvent } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { PageHero, SectionHeading } from '@/components/ui/PageHero';
import { Assemble } from '@/components/ui/Assemble';
import { EventRegistrationModal, todayIso } from '@/features/events/components/EventRegistration';
import { OngoingProgram } from '@/features/highlights/components/OngoingProgram';
import { downloadIcs, eventStart, formatEventDate, to24h } from '@/lib/calendar';
import heroImg from '@/assets/im3.jpeg';

const TABS = ['Upcoming', 'Special', 'Past'] as const;
type Tab = (typeof TABS)[number];
const SPECIAL = ['Special', 'Conference'];

const addToCalendar = (e: ChurchEvent) =>
  downloadIcs({ title: e.title, description: e.description, location: e.location, date: e.date, startTime: to24h(e.time) });

/** Live countdown to a start date. */
const useCountdown = (target: Date) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(target.getTime() - now, 0);
  return [
    [Math.floor(ms / 864e5), 'Days'],
    [Math.floor(ms / 36e5) % 24, 'Hours'],
    [Math.floor(ms / 6e4) % 60, 'Mins'],
    [Math.floor(ms / 1e3) % 60, 'Secs'],
  ] as const;
};

const Countdown = ({ event }: { event: ChurchEvent }) => {
  const parts = useCountdown(eventStart(event.date, to24h(event.time)));
  return (
    <div className="flex gap-2.5">
      {parts.map(([n, l]) => (
        <div key={l} className="w-[72px] py-3 rounded-2xl bg-white/10 ring-1 ring-white/15 backdrop-blur-md text-center">
          <p className="text-2xl font-semibold tabular-nums">{String(n).padStart(2, '0')}</p>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">{l}</p>
        </div>
      ))}
    </div>
  );
};

const Capacity = ({ e }: { e: ChurchEvent }) => {
  if (!e.maxCapacity) return null;
  const pct = Math.min(100, Math.round((e.registeredCount / e.maxCapacity) * 100));
  return (
    <div className="min-w-[160px]">
      <div className="flex justify-between text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {e.registeredCount} going</span>
        <span>{pct}%</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-slate-200 overflow-hidden">
        <div className="h-full rounded-full bg-kfm-blue transition-all duration-1000" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

/** One event as a wide row: date block, photo, details, actions. */
const EventRow = ({ e, past, onRegister }: { e: ChurchEvent; past: boolean; onRegister: (e: ChurchEvent) => void }) => {
  const cancelled = e.status === 'cancelled';
  const when = formatEventDate(e.date, to24h(e.time));
  const day = e.date.slice(8, 10);
  const month = new Date(`${e.date}T12:00:00`).toLocaleDateString('en-GB', { month: 'short' });

  return (
    <article className={`group grid md:grid-cols-[7rem_17rem_1fr] gap-5 md:gap-8 py-8 border-b border-slate-200 ${past || cancelled ? 'opacity-70' : ''}`}>
      <div className="flex md:block items-baseline gap-3">
        <p className="text-5xl md:text-6xl font-semibold tracking-tight text-kfm-navy-ink tabular-nums">{day}</p>
        <p className="md:mt-1 text-sm font-bold uppercase tracking-[0.2em] text-kfm-blue">
          {month} <span className="text-slate-400">{e.date.slice(0, 4)}</span>
        </p>
      </div>

      <Link to={`/events/${e.id}`} className="relative block aspect-[16/10] md:aspect-[4/3] rounded-[20px] overflow-hidden bg-kfm-navy">
        {e.banner && <img src={e.banner} alt="" loading="lazy" className="w-full h-full object-cover object-top transition-transform duration-[1.2s] ease-out-expo group-hover:scale-110" />}
        {e.category && (
          <span className="absolute left-3 top-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur text-[11px] font-bold uppercase tracking-[0.12em] text-kfm-navy-ink">
            {e.category}
          </span>
        )}
      </Link>

      <div className="flex flex-col">
        <Link to={`/events/${e.id}`} className="text-2xl sm:text-[1.75rem] font-semibold leading-tight tracking-tight text-kfm-navy-ink hover:text-kfm-blue transition-colors">
          {e.title}
        </Link>
        {cancelled && (
          <p className="mt-2 text-sm font-semibold text-kfm-rose-hover">This event has been cancelled. If you registered, the church office will be in touch.</p>
        )}
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4" /> {when.weekday}{when.time && `, ${when.time}`}</span>
          <span className="inline-flex items-center gap-1.5">
            {e.isOnline ? <Wifi className="w-4 h-4" /> : <MapPin className="w-4 h-4" />} {e.location}
          </span>
        </div>
        <p className="mt-3 max-w-2xl text-slate-600 leading-relaxed line-clamp-2">{e.description}</p>

        <div className="mt-auto pt-6 flex flex-wrap items-center gap-3">
          {!past && !cancelled && (
            <>
              <button onClick={() => onRegister(e)} className="btn-sweep btn-main h-11 px-6 rounded-full text-sm font-semibold">
                Register
              </button>
              <button
                onClick={() => addToCalendar(e)}
                aria-label={`Add ${e.title} to calendar`}
                className="h-11 w-11 rounded-full border border-slate-200 flex items-center justify-center text-kfm-navy-ink hover:bg-kfm-navy-ink hover:text-white transition-colors"
              >
                <CalendarPlus className="w-4 h-4" />
              </button>
            </>
          )}
          <Link to={`/events/${e.id}`} className="h-11 px-5 rounded-full bg-kfm-ice text-kfm-navy-ink text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-kfm-blue hover:text-white transition-colors">
            Details <ArrowUpRight className="w-4 h-4" />
          </Link>
          {!past && !cancelled && <div className="w-full sm:w-auto sm:ml-auto"><Capacity e={e} /></div>}
        </div>
      </div>
    </article>
  );
};

export const EventsPage = () => {
  const { events } = useApp() as { events: ChurchEvent[] };
  const [tab, setTab] = useState<Tab>('Upcoming');
  const [registering, setRegistering] = useState<ChurchEvent | null>(null);

  const today = todayIso();
  // Cancelled events stay in the list (marked), so people who registered see it
  const published = events.filter((e) => e.status === 'published' || e.status === 'cancelled');
  const upcoming = published.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = published.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date));
  const next = upcoming.find((e) => e.status === 'published');

  const list = tab === 'Past' ? past : tab === 'Special' ? upcoming.filter((e) => SPECIAL.includes(e.category ?? '')) : upcoming;
  const counts: Record<Tab, number> = { Upcoming: upcoming.length, Special: upcoming.filter((e) => SPECIAL.includes(e.category ?? '')).length, Past: past.length };

  return (
    <>
      <PageHero
        size="lg"
        eyebrow={next ? 'Next up' : 'Events'}
        title={next ? next.title : 'Gather with us.'}
        image={heroImg}
        poster={next?.banner}
        intro={
          next ? (
            <>
              {formatEventDate(next.date, to24h(next.time)).weekday}, {formatEventDate(next.date, to24h(next.time)).dayMonthYear}{formatEventDate(next.date, to24h(next.time)).at} — {next.location}
            </>
          ) : (
            'Services, conferences and fellowship days — there is always a seat for you.'
          )
        }
      >
        {next && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <Countdown event={next} />
            <div className="flex gap-3">
              <button onClick={() => setRegistering(next)} className="btn-sweep btn-main-light btn-shine-idle h-14 px-7 rounded-full font-semibold">
                Reserve a seat
              </button>
              <button
                onClick={() => addToCalendar(next)}
                className="h-14 px-6 rounded-full ring-1 ring-white/40 hover:bg-white hover:text-kfm-navy-ink font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <CalendarPlus className="w-4 h-4" /> <span className="hidden sm:inline">Add to calendar</span>
              </button>
            </div>
          </div>
        )}
      </PageHero>

      <OngoingProgram compact />

      {/* Every week */}
      <section className="pt-20 sm:pt-24 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid sm:grid-cols-3 gap-4">
            {SERVICE_TIMES.map((s, i) => (
              <Assemble key={s.day} x={(i - 1) * 200} y={(i - 1) === 0 ? 140 : 60} rotate={(i - 1) * 7} scale={0.85} delay={i * 0.05}>
              <div className="h-full rounded-[22px] bg-kfm-ice/70 p-6 transition-transform duration-500 hover:-translate-y-1">
                <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-kfm-blue">Every {s.day}</p>
                <p className="mt-3 text-2xl font-semibold text-kfm-navy-ink tabular-nums">{s.time}</p>
                <p className="mt-1 text-slate-500">{s.label}</p>
              </div>
              </Assemble>
            ))}
          </div>
        </div>
      </section>

      {/* Calendar */}
      <section className="py-20 sm:py-24 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <Assemble y={70}><div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <SectionHeading eyebrow="Calendar" title="What's coming up">
              Register ahead so we can prepare a seat — and add events straight to your phone's calendar.
            </SectionHeading>
            <div role="tablist" aria-label="Filter events" className="inline-flex self-start md:self-auto p-1 rounded-full bg-kfm-ice">
              {TABS.map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={`h-11 px-5 rounded-full text-sm font-semibold transition-all duration-300 ${tab === t ? 'bg-kfm-navy-ink text-white shadow' : 'text-kfm-navy-ink hover:bg-white'}`}
                >
                  {t} <span className={`ml-1 tabular-nums ${tab === t ? 'text-white/60' : 'text-slate-400'}`}>{counts[t]}</span>
                </button>
              ))}
            </div>
          </div></Assemble>

          <div className="mt-8 border-t border-slate-200">
            {list.length > 0 ? (
              list.map((e, i) => (
                <Assemble key={`${tab}-${e.id}`} x={i % 2 ? 180 : -180} y={60} rotate={i % 2 ? 2 : -2} delay={0.04}>
                  <EventRow e={e} past={tab === 'Past'} onRegister={setRegistering} />
                </Assemble>
              ))
            ) : (
              <div className="mt-8 rounded-[22px] bg-kfm-ice/70 px-6 py-16 text-center">
                <p className="text-xl font-semibold text-kfm-navy-ink">Nothing here yet.</p>
                <p className="mt-2 text-slate-500">New events are announced every month — check back soon.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <EventRegistrationModal event={registering} onClose={() => setRegistering(null)} />
    </>
  );
};
