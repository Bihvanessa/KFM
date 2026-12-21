import React from 'react';
import { Outlet } from 'react-router-dom';
import { PublicHeader } from '../components/public/PublicHeader';
import { MobileBottomNav } from '../components/public/MobileBottomNav';
import { Footer } from '../components/public/Footer';
import { AudioPlayer } from '../components/common/AudioPlayer';
import { Toast } from '../components/common/Toast';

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
