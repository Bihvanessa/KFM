import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Navigation, Quote } from 'lucide-react';
import { CONTACT, SERVICE_TIMES } from '@kfm/shared';
import { Reveal } from '@/components/ui/Reveal';
import { CountUp } from '@/components/ui/CountUp';
import congregationImg from '@/assets/im4.jpeg';
import choirImg from '@/assets/im2.jpeg';
import pastorImg from '@/assets/im1.jpeg';

const STATS = [
  { value: 4, label: 'Arms of ministry', note: 'Prayer · Fasting · Word · Charity' },
  { value: 1, label: 'Sunday service', note: 'Starts at 8:00 AM' },
  { value: 3, label: 'Gatherings a week', note: 'Sunday · Wednesday · Friday' },
];

export const WelcomeSection = () => (
  <section id="welcome" className="relative bg-white py-24 sm:py-32 overflow-hidden">
    <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-16 lg:gap-12 items-center">
      {/* Copy */}
      <div className="lg:col-span-6">
        <Reveal>
          <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] text-kfm-blue">
            <span className="w-10 h-px bg-kfm-blue" /> Welcome home
          </p>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="mt-5 font-display text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] font-medium tracking-tight text-kfm-navy-ink">
            A family where faith becomes <span className="text-kfm-blue">personal.</span>
          </h2>
        </Reveal>
        <Reveal delay={160}>
          <p className="mt-6 text-lg text-slate-600 leading-relaxed max-w-xl">
            Finding a church home can bring questions. At Kingdom Fellowship we believe faith is not a
            Sunday ritual — it is knowing Jesus for yourself, and growing with people who will walk the
            journey with you.
          </p>
        </Reveal>

        <Reveal delay={240}>
          <figure className="mt-10 pl-6 border-l-2 border-kfm-rose max-w-xl">
            <Quote className="w-6 h-6 text-kfm-rose/70 mb-3" />
            <blockquote className="font-display text-xl sm:text-[1.4rem] leading-snug font-medium text-kfm-navy-ink">
              “You are not here by accident. Our prayer is that you encounter His love and power every
              time we gather.”
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <img src={pastorImg} alt="" className="w-11 h-11 rounded-full object-cover object-top ring-2 ring-white shadow" />
              <span className="text-sm leading-tight">
                <strong className="block text-kfm-navy-ink">Prophet Joseph Munary</strong>
                <span className="text-slate-500">Lead Pastor</span>
              </span>
            </figcaption>
          </figure>
        </Reveal>

        <Reveal delay={320}>
          <Link to="/about" className="group mt-10 inline-flex items-center gap-2 font-bold text-kfm-navy-ink">
            <span className="link-underline">Our story & beliefs</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>

      {/* Photo collage */}
      <div className="lg:col-span-6 relative">
        <Reveal direction="zoom" className="relative">
          <div className="rounded-[2rem] overflow-hidden aspect-[4/3] shadow-2xl shadow-kfm-navy/15">
            <img src={congregationImg} alt="KFM members praying together at the anniversary service" className="w-full h-full object-cover transition-transform duration-[1.6s] ease-out-expo hover:scale-105" />
          </div>
        </Reveal>
        <Reveal delay={250} className="absolute -bottom-10 -left-4 sm:-left-10 w-[46%]">
          <div className="rounded-3xl overflow-hidden aspect-[4/3] ring-8 ring-white shadow-xl animate-float" style={{ ['--tilt' as string]: '-3deg' }}>
            <img src={choirImg} alt="The KFM choir" className="w-full h-full object-cover" />
          </div>
        </Reveal>
        <Reveal delay={400} className="absolute -top-6 right-4 sm:-right-4">
          <div className="rounded-2xl bg-white shadow-xl px-5 py-4 flex items-center gap-3 animate-float" style={{ animationDelay: '1.5s' }}>
            <span className="w-10 h-10 rounded-full bg-kfm-rose-soft text-kfm-rose flex items-center justify-center font-display text-lg">✦</span>
            <span className="text-sm leading-tight">
              <strong className="block text-kfm-navy-ink">Knowing Jesus</strong>
              <span className="text-slate-500">by experience</span>
            </span>
          </div>
        </Reveal>
      </div>
    </div>

    {/* Stats + visit card */}
    <div id="visit" className="max-w-7xl mx-auto px-5 sm:px-8 mt-28 sm:mt-32 scroll-mt-24 grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 grid sm:grid-cols-3 gap-6">
        {STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 100} className="border-t-2 border-kfm-navy-ink pt-6">
            <p className="font-display text-6xl font-medium text-kfm-navy-ink tabular-nums">
              <CountUp to={s.value} />
            </p>
            <p className="mt-3 font-bold text-kfm-navy-ink">{s.label}</p>
            <p className="text-sm text-slate-500">{s.note}</p>
          </Reveal>
        ))}
      </div>

      <Reveal delay={200} direction="right" className="lg:col-span-5">
        <div className="h-full rounded-[1.75rem] bg-kfm-ice p-7 sm:p-8">
          <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-kfm-blue">Plan your visit</p>
          <ul className="mt-5 divide-y divide-kfm-blue/10">
            {SERVICE_TIMES.map((s) => (
              <li key={s.day} className="py-3 flex items-baseline justify-between gap-4">
                <span>
                  <strong className="text-kfm-navy-ink">{s.day}</strong>
                  <span className="block text-sm text-slate-500">
                    {s.label}
                    {s.note && ` · ${s.note}`}
                  </span>
                </span>
                <span className="font-display text-xl text-kfm-navy-ink tabular-nums whitespace-nowrap shrink-0">{s.time}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 flex items-start gap-2 text-sm">
            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-kfm-blue" />
            <span>
              <strong className="block text-kfm-navy-ink">{CONTACT.addressLine}</strong>
              <span className="text-slate-500">{CONTACT.addressCity}</span>
            </span>
          </p>
          <div className="mt-4 relative h-48 rounded-2xl overflow-hidden bg-white">
            <iframe
              title="Map to KFM Global, behind Gendarmerie Mbankolo"
              src={CONTACT.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 w-full h-full border-0 grayscale-[35%]"
            />
          </div>
          <a
            href={CONTACT.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-kfm-navy-ink text-white text-sm font-semibold hover:bg-kfm-blue transition-colors"
          >
            <Navigation className="w-4 h-4" /> Get directions
          </a>
        </div>
      </Reveal>
    </div>
  </section>
);
