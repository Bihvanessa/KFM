import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CalendarPlus, Clock, MapPin, Navigation, Users, Wifi } from 'lucide-react';
import type { ChurchEvent } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { PageHero } from '@/components/ui/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { EventRegistrationModal, todayIso } from '@/features/events/components/EventRegistration';
import { downloadIcs, formatEventDate, mapsLink, to24h } from '@/lib/calendar';
import fallback from '@/assets/im3.jpeg';

export const EventDetailPage = () => {
  const { id } = useParams();
  const { events } = useApp() as { events: ChurchEvent[] };
  const [registering, setRegistering] = useState<ChurchEvent | null>(null);

  const event = events.find((e) => e.id === id) || events[0];
  if (!event) return null;
  const when = formatEventDate(event.date, to24h(event.time));
  const past = event.date < todayIso();
  const cancelled = event.status === 'cancelled';
  const open = !past && !cancelled;
  const pct = event.maxCapacity ? Math.min(100, Math.round((event.registeredCount / event.maxCapacity) * 100)) : null;
  const more = events
    .filter((e) => e.status === 'published' && e.id !== event.id && e.date >= todayIso())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const facts = [
    { icon: Clock, label: when.weekday, value: `${when.dayMonthYear}${when.at}` },
    { icon: event.isOnline ? Wifi : MapPin, label: event.isOnline ? 'Online' : 'Venue', value: event.location },
  ];

  return (
    <>
      <PageHero eyebrow={cancelled ? 'Cancelled' : event.category || 'Event'} title={event.title} image={fallback} poster={event.banner} intro={`${when.weekday}, ${when.dayMonthYear}${when.at}`}>
        {open && (
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setRegistering(event)} className="btn-sweep btn-main-light btn-shine-idle h-14 px-7 rounded-full font-semibold">
              Reserve a seat
            </button>
            <button
              onClick={() => downloadIcs({ title: event.title, description: event.description, location: event.location, date: event.date, startTime: to24h(event.time) })}
              className="h-14 px-6 rounded-full ring-1 ring-white/40 hover:bg-white hover:text-kfm-navy-ink font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <CalendarPlus className="w-4 h-4" /> Add to calendar
            </button>
          </div>
        )}
      </PageHero>

      <section className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Link to="/events" className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-kfm-navy-ink">
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> All events
          </Link>

          <div className="mt-8 grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <Reveal className="lg:col-span-7">
              <h2 className="text-2xl font-semibold text-kfm-navy-ink">About this event</h2>
              <p className="mt-5 text-[18px] leading-[1.75] text-slate-600 whitespace-pre-line">{event.description}</p>
              {event.banner && <img src={event.banner} alt={`${event.title} poster`} className="mt-10 w-full max-w-md rounded-[22px] shadow-xl shadow-kfm-navy/15 lg:hidden" />}
              {event.isOnline && event.meetingLink && (
                <a href={event.meetingLink} target="_blank" rel="noreferrer" className="mt-8 group inline-flex items-center gap-2 h-12 px-6 rounded-full bg-kfm-navy-ink text-white font-semibold hover:bg-kfm-blue transition-colors">
                  Join online <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
              {cancelled && (
                <p className="mt-8 rounded-2xl bg-kfm-rose-soft px-5 py-4 text-[15px] font-semibold text-kfm-rose-hover">
                  This event has been cancelled. If you registered, the church office will be in touch with you.
                </p>
              )}
              {past && !cancelled && <p className="mt-8 inline-block px-4 py-2 rounded-full bg-slate-100 text-sm font-semibold text-slate-500">This event has already taken place.</p>}
            </Reveal>

            <aside className="lg:col-span-5 lg:sticky lg:top-28">
              <Reveal direction="right" className="rounded-[24px] bg-kfm-ice/70 p-7 sm:p-8">
                <dl className="divide-y divide-slate-200">
                  {facts.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-4 py-4 first:pt-0">
                      <span className="w-10 h-10 shrink-0 rounded-full bg-white flex items-center justify-center text-kfm-blue">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <dt className="text-sm text-slate-500">{label}</dt>
                        <dd className="font-semibold text-kfm-navy-ink">{value}</dd>
                      </div>
                    </div>
                  ))}
                  {pct !== null && open && (
                    <div className="py-4">
                      <div className="flex justify-between text-sm text-slate-500">
                        <span className="inline-flex items-center gap-1.5"><Users className="w-4 h-4" /> {event.registeredCount} registered</span>
                        <span>{event.maxCapacity} seats</span>
                      </div>
                      <div className="mt-2.5 h-2 rounded-full bg-white overflow-hidden">
                        <div className="h-full rounded-full bg-kfm-blue" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}
                </dl>
                <div className="mt-4 grid gap-3">
                  {open && (
                    <button onClick={() => setRegistering(event)} className="btn-sweep btn-main h-12 rounded-full font-semibold">
                      Register now
                    </button>
                  )}
                  {!event.isOnline && (
                    <a href={mapsLink(event.location)} target="_blank" rel="noreferrer" className="h-12 rounded-full bg-white text-kfm-navy-ink font-semibold inline-flex items-center justify-center gap-2 hover:bg-slate-100 transition-colors">
                      <Navigation className="w-4 h-4" /> Get directions
                    </a>
                  )}
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>

      {more.length > 0 && (
        <section className="pb-24 sm:pb-28">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <Reveal className="flex items-end justify-between gap-6">
              <h2 className="font-display text-[clamp(2rem,4vw,3rem)] font-semibold tracking-tight text-kfm-navy-ink">More events</h2>
              <Link to="/events" className="font-semibold text-kfm-navy-ink link-underline">See all</Link>
            </Reveal>
            <div className="mt-10 grid md:grid-cols-3 gap-6">
              {more.map((e, i) => {
                const w = formatEventDate(e.date, to24h(e.time));
                return (
                  <Reveal key={e.id} delay={i * 100}>
                    <Link to={`/events/${e.id}`} className="group block">
                      <span className="relative block aspect-[4/3] rounded-[20px] overflow-hidden bg-kfm-navy">
                        {e.banner && <img src={e.banner} alt="" loading="lazy" className="w-full h-full object-cover object-top transition-transform duration-[1.2s] ease-out-expo group-hover:scale-110" />}
                        <span className="absolute left-4 top-4 px-3 py-1.5 rounded-full bg-white text-kfm-navy-ink text-xs font-bold">{w.dayMonthYear}</span>
                      </span>
                      <span className="mt-4 block text-xl font-semibold text-kfm-navy-ink group-hover:text-kfm-blue transition-colors">{e.title}</span>
                      <span className="mt-1 block text-sm text-slate-500">{w.weekday}{w.at}</span>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <EventRegistrationModal event={registering} onClose={() => setRegistering(null)} />
    </>
  );
};
