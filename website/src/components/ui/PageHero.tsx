import type { ReactNode } from 'react';
import { SplitWords } from '@/components/ui/SplitWords';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  /** Words of the title shown in the light-blue accent */
  accentWords?: string[];
  intro?: ReactNode;
  image: string;
  /** Which part of a tall photo stays in view, e.g. 'center 20%' to keep faces (default: centre). */
  imagePosition?: string;
  /** Extra content under the intro (buttons, meta) */
  children?: ReactNode;
  /** Bottom strip inside the panel (stats, quick facts) */
  footer?: ReactNode;
  size?: 'md' | 'lg';
  /** A poster/flyer shown whole on the right (large screens), floating. */
  poster?: string;
}

/**
 * Rounded, inset dark photo panel used at the top of inner pages — same language as the
 * homepage hero, shorter. The transparent header sits on top of it (see lib/heroRoutes).
 */
export const PageHero = ({ eyebrow, title, accentWords = [], intro, image, imagePosition, children, footer, size = 'md', poster }: PageHeroProps) => (
  <section
    className={`relative m-1.5 sm:m-3 rounded-[22px] sm:rounded-[30px] overflow-hidden isolate bg-kfm-navy text-white flex flex-col ${
      size === 'lg' ? 'min-h-[max(620px,min(78svh,820px))]' : 'min-h-[max(520px,min(64svh,680px))]'
    }`}
  >
    <img src={image} alt="" style={imagePosition ? { objectPosition: imagePosition } : undefined} className="absolute inset-0 -z-10 w-full h-full object-cover animate-kenburns" />
    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-kfm-navy via-kfm-navy/70 to-kfm-navy/30" />
    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-kfm-navy/70 via-transparent to-transparent" />

    <div className="flex-1 flex items-end">
      <div className="max-w-7xl w-full mx-auto px-5 sm:px-8 pt-32 pb-10 sm:pb-14 lg:grid lg:grid-cols-12 lg:gap-12 lg:items-end">
        <div className={poster ? 'lg:col-span-8' : 'lg:col-span-12'}>
        <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] text-sky-300 animate-[word-rise_0.9s_cubic-bezier(0.16,1,0.3,1)_both]">
          <span className="w-10 h-px bg-sky-300" /> {eyebrow}
        </p>
        <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.98] font-semibold tracking-tight">
          <SplitWords text={title} delay={120} accentWords={accentWords} accentClassName="text-sky-300" />
        </h1>
        {intro && (
          <div className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/75 animate-[word-rise_1s_0.45s_cubic-bezier(0.16,1,0.3,1)_both]">
            {intro}
          </div>
        )}
        {children && <div className="mt-8 animate-[word-rise_1s_0.6s_cubic-bezier(0.16,1,0.3,1)_both]">{children}</div>}
        </div>
        {poster && (
          <div className="hidden lg:block lg:col-span-4 animate-[pop-in_1s_0.3s_cubic-bezier(0.16,1,0.3,1)_both]">
            <div className="animate-float" style={{ ['--tilt' as string]: '3deg' }}>
              <img src={poster} alt="" className="block ml-auto w-auto max-w-full max-h-[440px] rounded-[22px] shadow-2xl shadow-black/50 ring-1 ring-white/15" />
            </div>
          </div>
        )}
      </div>
    </div>

    {footer && <div className="border-t border-white/10 bg-kfm-navy/60 backdrop-blur-md">{footer}</div>}
  </section>
);

/** Small eyebrow + heading used for sections on inner pages. */
export const SectionHeading = ({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) => (
  <div>
    <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] text-kfm-blue">
      <span className="w-10 h-px bg-kfm-blue" /> {eyebrow}
    </p>
    <h2 className="mt-4 font-display text-[clamp(2.1rem,4.2vw,3.25rem)] leading-[1.02] font-semibold tracking-tight text-kfm-navy-ink">
      {title}
    </h2>
    {children && <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-slate-600">{children}</p>}
  </div>
);
