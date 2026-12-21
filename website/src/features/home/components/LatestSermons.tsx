import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import type { Sermon } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Reveal } from '@/components/ui/Reveal';
import speakerA from '@/assets/im6.jpeg';
import speakerB from '@/assets/im1.jpeg';
import speakerC from '@/assets/im5.jpeg';

/** Church photos used when a sermon has no thumbnail or it fails to load. */
const FALLBACKS = [speakerA, speakerB, speakerC];

const fmt = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const LatestSermons = () => {
  const { sermons } = useApp() as { sermons: Sermon[] };
  const latest = sermons.filter((s) => s.status === 'published').slice(0, 3);
  if (latest.length === 0) return null;

  return (
    <section id="messages" className="bg-kfm-ice/60 py-24 sm:py-32">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <Reveal>
            <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] text-kfm-blue">
              <span className="w-10 h-px bg-kfm-blue" /> Study of the Word
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[1.02] font-medium tracking-tight text-kfm-navy-ink">
              Recent messages
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <Link to="/sermons" className="group inline-flex items-center gap-2 font-bold text-kfm-navy-ink">
              <span className="link-underline">All sermons</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {latest.map((s, i) => (
            <Reveal key={s.id} delay={i * 120}>
              <Link to={`/sermons/${s.id}`} className="group block">
                <div className="relative overflow-hidden rounded-2xl aspect-[16/10] bg-kfm-navy">
                  <img
                    src={s.thumbnail || FALLBACKS[i % FALLBACKS.length]}
                    alt=""
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallback) {
                        img.dataset.fallback = '1';
                        img.src = FALLBACKS[i % FALLBACKS.length];
                      }
                    }}
                    className="w-full h-full object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-kfm-navy/20 group-hover:bg-kfm-navy/45 transition-colors duration-500" />
                  <span className="absolute left-5 bottom-5 w-12 h-12 rounded-full bg-white text-kfm-navy-ink flex items-center justify-center shadow-lg transition-all duration-500 group-hover:scale-110 group-hover:bg-kfm-rose group-hover:text-white">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </span>
                  {s.duration && (
                    <span className="absolute right-4 top-4 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur text-white text-xs font-semibold">
                      {s.duration}
                    </span>
                  )}
                </div>
                <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.16em] text-kfm-blue">
                  {s.series || s.category} · {fmt(s.date)}
                </p>
                <h3 className="mt-2 font-display text-2xl leading-snug font-medium text-kfm-navy-ink group-hover:text-kfm-blue transition-colors">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-slate-500">{s.speaker}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
