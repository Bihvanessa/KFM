import React from 'react';
import { Outlet } from 'react-router-dom';
import { PublicHeader } from '@/layouts/public/PublicHeader';
import { MobileBottomNav } from '@/layouts/public/MobileBottomNav';
import { Footer } from '@/layouts/public/Footer';
import { AudioPlayer } from '@/features/sermons/components/AudioPlayer';
import { Toast } from '@/components/ui/Toast';

export const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background selection:bg-primary selection:text-white">
      <PublicHeader />
      <main className="flex-grow pb-20 md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      <AudioPlayer />
      <Toast />
    </div>
  );
};
