import { useSearchParams } from 'react-router-dom';
import { HeroSection } from '@/features/home/components/HeroSection';
import { MarqueeBand } from '@/features/home/components/MarqueeBand';
import { WelcomeSection } from '@/features/home/components/WelcomeSection';
import { LatestSermons } from '@/features/home/components/LatestSermons';
import { FeaturedEvent } from '@/features/highlights/components/FeaturedEvent';
import { PromoCards } from '@/features/highlights/components/PromoCards';
import { OngoingProgram } from '@/features/highlights/components/OngoingProgram';
import { AppointmentSection } from '@/features/appointments/components/AppointmentSection';

/** Two hero intros to choose from while deciding: /?hero=window, or the default "zoom through the words". */
export const HomePage = () => {
  const [params, setParams] = useSearchParams();
  const hero = params.get('hero') === 'window' ? 'window' : 'words';
  return (
  <>
    <HeroSection key={hero} variant={hero} />
    {import.meta.env.DEV && (
      <div className="fixed left-3 bottom-24 lg:bottom-4 z-[60] flex gap-1 p-1 rounded-full bg-white/95 shadow-xl text-xs font-bold text-kfm-navy-ink">
        {(['words', 'window'] as const).map((v) => (
          <button
            key={v}
            onClick={() => { setParams(v === 'words' ? {} : { hero: v }); window.scrollTo(0, 0); }}
            className={`px-3 py-1.5 rounded-full ${hero === v ? 'bg-kfm-navy text-white' : 'hover:bg-kfm-mist'}`}
          >
            {v === 'words' ? 'Hero A · Words' : 'Hero B · Window'}
          </button>
        ))}
      </div>
    )}
    <MarqueeBand />
    <OngoingProgram />
    <WelcomeSection />
    <FeaturedEvent />
    <PromoCards />
    <LatestSermons />
    <AppointmentSection />
  </>
  );
};
