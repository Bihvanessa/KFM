import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';

// Layouts
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { DiscipleshipPage } from './pages/public/DiscipleshipPage';
import { PartnershipPage } from './pages/public/PartnershipPage';
import { SermonsPage } from './pages/public/SermonsPage';
import { SermonDetailPage } from './pages/public/SermonDetailPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { EventsPage } from './pages/public/EventsPage';
import { EventDetailPage } from './pages/public/EventDetailPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { ImNewPage } from './pages/public/ImNewPage';

// Dashboard Pages
import { LoginPage } from './pages/dashboard/LoginPage';
import { OverviewPage } from './pages/dashboard/OverviewPage';
import { GalleryMgmtPage } from './pages/dashboard/GalleryMgmtPage';
import { SermonsMgmtPage } from './pages/dashboard/SermonsMgmtPage';
import { EventsMgmtPage } from './pages/dashboard/EventsMgmtPage';
import { StaffMgmtPage } from './pages/dashboard/StaffMgmtPage';
import { DevotionalsMgmtPage } from './pages/dashboard/DevotionalsMgmtPage';
import { AnnouncementsMgmtPage } from './pages/dashboard/AnnouncementsMgmtPage';
import { DonationsSummaryPage } from './pages/dashboard/DonationsSummaryPage';
import { WorkersMgmtPage } from './pages/dashboard/WorkersMgmtPage';
import { LogsPage } from './pages/dashboard/LogsPage';
import { ScrollToTop } from './components/common/ScrollToTop';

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
