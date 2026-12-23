import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DASHBOARD_SECTIONS, PORTAL } from '@kfm/shared';
import { Providers } from '@/app/providers';
import { RequirePermission } from '@/app/RequirePermission';
import { ScrollToTop } from '@/components/ui/ScrollToTop';

// Layouts
import { PublicLayout } from '@/layouts/PublicLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';

// Public pages
import { HomePage } from '@/features/home/pages/HomePage';
import { AboutPage } from '@/features/about/pages/AboutPage';
import { SermonsPage } from '@/features/sermons/pages/SermonsPage';
import { SermonDetailPage } from '@/features/sermons/pages/SermonDetailPage';
import { EventsPage } from '@/features/events/pages/EventsPage';
import { EventDetailPage } from '@/features/events/pages/EventDetailPage';
import { GalleryPage } from '@/features/gallery/pages/GalleryPage';
import { GivePage } from '@/features/giving/pages/GivePage';
import { PartnershipPage } from '@/features/giving/pages/PartnershipPage';
import { ContactPage } from '@/features/contact/pages/ContactPage';
import { DiscipleshipPage } from '@/features/discipleship/pages/DiscipleshipPage';

// Workers' dashboard
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { ChoosePasswordPage } from '@/features/auth/pages/ChoosePasswordPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { SecurityPage } from '@/features/account/pages/SecurityPage';
import { OverviewPage } from '@/features/overview/pages/OverviewPage';
import { SermonsMgmtPage } from '@/features/sermons/pages/SermonsMgmtPage';
import { LivestreamMgmtPage } from '@/features/livestream/pages/LivestreamMgmtPage';
import { GalleryMgmtPage } from '@/features/gallery/pages/GalleryMgmtPage';
import { EventsMgmtPage } from '@/features/events/pages/EventsMgmtPage';
import { AnnouncementsMgmtPage } from '@/features/announcements/pages/AnnouncementsMgmtPage';
import { ContactMessagesPage } from '@/features/contact/pages/ContactMessagesPage';
import { DevotionalsMgmtPage } from '@/features/devotionals/pages/DevotionalsMgmtPage';
import { StaffMgmtPage } from '@/features/staff/pages/StaffMgmtPage';
import { DonationsSummaryPage } from '@/features/giving/pages/DonationsSummaryPage';
import { WorkersMgmtPage } from '@/features/workers/pages/WorkersMgmtPage';
import { LogsPage } from '@/features/logs/pages/LogsPage';
import { HighlightsMgmtPage } from '@/features/highlights/pages/HighlightsMgmtPage';
import { AppointmentsMgmtPage } from '@/features/appointments/pages/AppointmentsMgmtPage';

/** Page for each dashboard section; which roles may open it lives in @kfm/shared (DASHBOARD_SECTIONS). */
const DASHBOARD_PAGES = {
  highlights: HighlightsMgmtPage,
  appointments: AppointmentsMgmtPage,
  sermons: SermonsMgmtPage,
  livestream: LivestreamMgmtPage,
  gallery: GalleryMgmtPage,
  events: EventsMgmtPage,
  announcements: AnnouncementsMgmtPage,
  messages: ContactMessagesPage,
  devotionals: DevotionalsMgmtPage,
  staff: StaffMgmtPage,
  donations: DonationsSummaryPage,
  workers: WorkersMgmtPage,
  logs: LogsPage,
};

export default function App() {
  return (
    <Providers>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public website */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="sermons" element={<SermonsPage />} />
            <Route path="sermons/:id" element={<SermonDetailPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="events/:id" element={<EventDetailPage />} />
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="give" element={<GivePage />} />
            <Route path="partnership" element={<PartnershipPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="discipleship" element={<DiscipleshipPage />} />
            <Route path="im-new" element={<Navigate to="/about" replace />} />
          </Route>

          {/* Workers' sign-in: not linked from the public site (address lives in @kfm/shared PORTAL) */}
          <Route path={PORTAL.signIn} element={<LoginPage />} />
          <Route path={PORTAL.choosePassword} element={<ChoosePasswordPage />} />
          <Route path={PORTAL.resetPassword} element={<ResetPasswordPage />} />

          {/* Workers' dashboard — every section is permission-guarded */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<OverviewPage />} />
            {/* Every worker's own account page, whatever their role */}
            <Route path="account" element={<SecurityPage />} />
            {DASHBOARD_SECTIONS.filter((s) => s.path).map((s) => {
              const Page = DASHBOARD_PAGES[s.key];
              return (
                <Route
                  key={s.key}
                  path={s.path}
                  element={
                    <RequirePermission anyOf={s.anyOf}>
                      <Page />
                    </RequirePermission>
                  }
                />
              );
            })}
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Providers>
  );
}
