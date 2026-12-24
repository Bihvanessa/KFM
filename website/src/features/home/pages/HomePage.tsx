import { HeroSection } from '@/features/home/components/HeroSection';
import { MarqueeBand } from '@/features/home/components/MarqueeBand';
import { WelcomeSection } from '@/features/home/components/WelcomeSection';
import { LatestSermons } from '@/features/home/components/LatestSermons';
import { FeaturedEvent } from '@/features/highlights/components/FeaturedEvent';
import { PromoCards } from '@/features/highlights/components/PromoCards';
import { OngoingProgram } from '@/features/highlights/components/OngoingProgram';
import { lazy, Suspense } from 'react';
import { PublicNotices } from '@/features/announcements/components/PublicNotices';
import { DailyWord } from '@/features/devotionals/components/DailyWord';

// The booking form (and its form-checking code) arrives just after the rest of the page.
const AppointmentSection = lazy(() =>
  import('@/features/appointments/components/AppointmentSection').then((m) => ({ default: m.AppointmentSection })),
);
/** Keeps the "#appointment" spot on the page while the form loads, so links still land there. */
const AppointmentSpot = () => <section id="appointment" className="min-h-[70vh] bg-[#F4F6F7]" aria-busy="true" />;

export const HomePage = () => (
  <>
    <HeroSection />
    <MarqueeBand />
    <PublicNotices />
    <OngoingProgram />
    <WelcomeSection />
    <FeaturedEvent />
    <PromoCards />
    <LatestSermons />
    <DailyWord />
    <Suspense fallback={<AppointmentSpot />}>
      <AppointmentSection />
    </Suspense>
  </>
);
