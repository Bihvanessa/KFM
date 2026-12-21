import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PublicHeader } from '@/layouts/public/PublicHeader';
import { MobileBottomNav } from '@/layouts/public/MobileBottomNav';
import { Footer } from '@/layouts/public/Footer';
import { AudioPlayer } from '@/features/sermons/components/AudioPlayer';
import { Toast } from '@/components/ui/Toast';
import { hasDarkHero } from '@/lib/heroRoutes';

export const PublicLayout = () => {
  const { pathname } = useLocation();
  // The homepage hero sits under the transparent header; other pages start below it.
  const offsetForHeader = !hasDarkHero(pathname);

  return (
    <div className="min-h-screen flex flex-col bg-white text-kfm-navy-ink selection:bg-kfm-blue selection:text-white">
      <PublicHeader />
      <main className={`flex-grow ${offsetForHeader ? 'pt-[88px] sm:pt-[100px]' : ''}`}>
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      <AudioPlayer />
      <Toast />
    </div>
  );
};
