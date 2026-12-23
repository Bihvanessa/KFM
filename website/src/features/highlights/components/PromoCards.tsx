import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { PromoCard } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Assemble } from '@/components/ui/Assemble';

const CardLink = ({ to, className, children }: { to: string; className: string; children: ReactNode }) =>
  /^https?:\/\//.test(to) ? (
    <a href={to} target="_blank" rel="noreferrer" className={className}>{children}</a>
  ) : (
    <Link to={to} className={className}>{children}</Link>
  );

/** A designed flyer: shown whole (never cropped or covered), with the text in a panel below it. */
const PosterCard = ({ c }: { c: PromoCard }) => (
  <article className="sweep-host group relative h-full flex flex-col overflow-hidden rounded-[1.75rem] bg-kfm-navy text-white">
    <div className="relative overflow-hidden">
      <img src={c.image} alt={`${c.title} poster`} className="w-full h-auto block transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.04]" />
    </div>
    <div className="flex-1 flex flex-col p-7 sm:p-8">
      <h3 className="text-2xl sm:text-[1.75rem] font-bold tracking-tight leading-tight">{c.title}</h3>
      <p className="mt-3 text-white/75 leading-relaxed">{c.text}</p>
      <CardLink
        to={c.ctaLink}
        className="mt-auto pt-6 self-start inline-flex items-center gap-2 font-semibold text-white after:absolute after:inset-0"
      >
        <span className="btn-sweep inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-kfm-rose group-hover:bg-kfm-rose-hover transition-colors">
          {c.ctaLabel}
          <ArrowRight className="w-4 h-4 -mr-1 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </CardLink>
    </div>
  </article>
);

/** "What's happening" — large photo cards managed by the Media Team. */
export const PromoCards = () => {
  const { promoCards } = useApp() as { promoCards: PromoCard[] };
  const cards = promoCards.filter((c) => c.isVisible).sort((a, b) => a.order - b.order);
  if (cards.length === 0) return null;

  return (
    <section id="happening" className="bg-white py-24 sm:py-32 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <Assemble x={-160}>
            <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] text-kfm-blue">
              <span className="w-10 h-px bg-kfm-blue" /> Events & moments
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[1.02] font-medium tracking-tight text-kfm-navy-ink">
              What's happening
            </h2>
          </Assemble>
          <Assemble x={160} delay={0.08}>
            <Link to="/events" className="group inline-flex items-center gap-2 font-bold text-kfm-navy-ink">
              <span className="link-underline">See all events</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Assemble>
        </div>

        <div className={`grid gap-5 sm:gap-6 ${cards.length === 1 ? '' : cards.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
          {cards.map((c, i) => (
            <Assemble key={c.id} x={i % 2 ? 240 : -240} y={140} rotate={i % 2 ? 7 : -7} scale={0.85} delay={0.05 + i * 0.08} className="h-full">
              {c.kind === 'poster' ? (
                <PosterCard c={c} />
              ) : (
              <article className="group relative overflow-hidden rounded-[1.75rem] aspect-[4/5] sm:aspect-square md:aspect-auto md:h-full md:min-h-[560px] bg-kfm-navy">
                <img
                  src={c.image}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/0 transition-opacity duration-500" />
                <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10 text-white">
                  <h3 className="text-[1.9rem] sm:text-4xl font-extrabold tracking-tight leading-tight">{c.title}</h3>
                  <p className="mt-3 text-white/85 leading-relaxed max-w-md">{c.text}</p>
                  <CardLink
                    to={c.ctaLink}
                    className="mt-6 inline-flex items-center gap-2 px-9 py-3.5 rounded-full bg-kfm-blue text-white font-bold transition-all duration-300 hover:bg-white hover:text-kfm-navy-ink after:absolute after:inset-0"
                  >
                    {c.ctaLabel}
                    <ArrowRight className="w-4 h-4 -mr-1 transition-transform duration-300 group-hover:translate-x-1" />
                  </CardLink>
                </div>
              </article>
              )}
            </Assemble>
          ))}
        </div>
      </div>
    </section>
  );
};
