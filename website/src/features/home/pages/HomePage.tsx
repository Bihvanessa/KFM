import { HeroSection } from '@/features/home/components/HeroSection';
import { MarqueeBand } from '@/features/home/components/MarqueeBand';
import { WelcomeSection } from '@/features/home/components/WelcomeSection';
import { LatestSermons } from '@/features/home/components/LatestSermons';
import { FeaturedEvent } from '@/features/highlights/components/FeaturedEvent';
import { PromoCards } from '@/features/highlights/components/PromoCards';
import { OngoingProgram } from '@/features/highlights/components/OngoingProgram';
import { AppointmentSection } from '@/features/appointments/components/AppointmentSection';

export const HomePage = () => (
  <>
    <HeroSection />
    <MarqueeBand />
    <OngoingProgram />
    <WelcomeSection />
    <FeaturedEvent />
    <PromoCards />
    <LatestSermons />
    <AppointmentSection />
  </>
);
