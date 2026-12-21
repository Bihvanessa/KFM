import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';

// Layouts
import { PublicLayout } from '@/layouts/PublicLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';

// Public Pages
import { HomePage } from '@/features/home/pages/HomePage';
import { DiscipleshipPage } from '@/features/discipleship/pages/DiscipleshipPage';
import { PartnershipPage } from '@/features/giving/pages/PartnershipPage';
import { SermonsPage } from '@/features/sermons/pages/SermonsPage';
import { SermonDetailPage } from '@/features/sermons/pages/SermonDetailPage';
import { GalleryPage } from '@/features/gallery/pages/GalleryPage';
import { EventsPage } from '@/features/events/pages/EventsPage';
import { EventDetailPage } from '@/features/events/pages/EventDetailPage';
import { AboutPage } from '@/features/about/pages/AboutPage';
import { ContactPage } from '@/features/contact/pages/ContactPage';
import { ImNewPage } from '@/features/about/pages/ImNewPage';

// Dashboard Pages
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { OverviewPage } from '@/features/overview/pages/OverviewPage';
import { GalleryMgmtPage } from '@/features/gallery/pages/GalleryMgmtPage';
import { SermonsMgmtPage } from '@/features/sermons/pages/SermonsMgmtPage';
import { EventsMgmtPage } from '@/features/events/pages/EventsMgmtPage';
import { StaffMgmtPage } from '@/features/staff/pages/StaffMgmtPage';
import { DevotionalsMgmtPage } from '@/features/devotionals/pages/DevotionalsMgmtPage';
import { AnnouncementsMgmtPage } from '@/features/announcements/pages/AnnouncementsMgmtPage';
import { DonationsSummaryPage } from '@/features/giving/pages/DonationsSummaryPage';
import { WorkersMgmtPage } from '@/features/workers/pages/WorkersMgmtPage';
import { LogsPage } from '@/features/logs/pages/LogsPage';
import { ScrollToTop } from '@/components/ui/ScrollToTop';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Website Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="discipleship" element={<DiscipleshipPage />} />
            <Route path="partnership" element={<PartnershipPage />} />
            <Route path="sermons" element={<SermonsPage />} />
            <Route path="sermons/:id" element={<SermonDetailPage />} />
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="events/:id" element={<EventDetailPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="im-new" element={<Navigate to="/about" replace />} />
            {/* Backward compatibility: /give routes to official partnership */}
            <Route path="give" element={<Navigate to="/partnership" replace />} />
          </Route>

          {/* Workers Auth */}
          <Route path="/login" element={<LoginPage />} />

          {/* Workers Private Dashboard Routes (Isolated by Department & RBAC) */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="gallery" element={<GalleryMgmtPage />} />
            <Route path="sermons" element={<SermonsMgmtPage />} />
            <Route path="events" element={<EventsMgmtPage />} />
            <Route path="staff" element={<StaffMgmtPage />} />
            <Route path="devotionals" element={<DevotionalsMgmtPage />} />
            <Route path="announcements" element={<AnnouncementsMgmtPage />} />
            <Route path="donations" element={<DonationsSummaryPage />} />
            <Route path="workers" element={<WorkersMgmtPage />} />
            <Route path="logs" element={<LogsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
