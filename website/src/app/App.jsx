import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DASHBOARD_SECTIONS, PORTAL } from '@kfm/shared';
import { Providers } from '@/app/providers';
import { RequirePermission } from '@/app/RequirePermission';
import { ScrollToTop } from '@/components/ui/ScrollToTop';

// Layouts
import { PublicLayout } from '@/layouts/PublicLayout';

// The homepage arrives with the first download; every other page only when it is opened,
// so visitors on mobile data download as little as possible.
import { HomePage } from '@/features/home/pages/HomePage';

const lazyNamed = (load, name) => React.lazy(() => load().then((m) => ({ default: m[name] })));

// Public pages
const AboutPage = lazyNamed(() => import('@/features/about/pages/AboutPage'), 'AboutPage');
const SermonsPage = lazyNamed(() => import('@/features/sermons/pages/SermonsPage'), 'SermonsPage');
const SermonDetailPage = lazyNamed(() => import('@/features/sermons/pages/SermonDetailPage'), 'SermonDetailPage');
const EventsPage = lazyNamed(() => import('@/features/events/pages/EventsPage'), 'EventsPage');
const EventDetailPage = lazyNamed(() => import('@/features/events/pages/EventDetailPage'), 'EventDetailPage');
const GalleryPage = lazyNamed(() => import('@/features/gallery/pages/GalleryPage'), 'GalleryPage');
const GivePage = lazyNamed(() => import('@/features/giving/pages/GivePage'), 'GivePage');
const PartnershipPage = lazyNamed(() => import('@/features/giving/pages/PartnershipPage'), 'PartnershipPage');
const ContactPage = lazyNamed(() => import('@/features/contact/pages/ContactPage'), 'ContactPage');
const DiscipleshipPage = lazyNamed(() => import('@/features/discipleship/pages/DiscipleshipPage'), 'DiscipleshipPage');

// Workers' dashboard: sign-in and dashboard code is loaded only when a worker opens those pages.

const LoginPage = lazyNamed(() => import('@/features/auth/pages/LoginPage'), 'LoginPage');
const ChoosePasswordPage = lazyNamed(() => import('@/features/auth/pages/ChoosePasswordPage'), 'ChoosePasswordPage');
const ResetPasswordPage = lazyNamed(() => import('@/features/auth/pages/ResetPasswordPage'), 'ResetPasswordPage');
const DashboardLayout = lazyNamed(() => import('@/layouts/DashboardLayout'), 'DashboardLayout');
const SecurityPage = lazyNamed(() => import('@/features/account/pages/SecurityPage'), 'SecurityPage');
const OverviewPage = lazyNamed(() => import('@/features/overview/pages/OverviewPage'), 'OverviewPage');
const SermonsMgmtPage = lazyNamed(() => import('@/features/sermons/pages/SermonsMgmtPage'), 'SermonsMgmtPage');
const LivestreamMgmtPage = lazyNamed(() => import('@/features/livestream/pages/LivestreamMgmtPage'), 'LivestreamMgmtPage');
const GalleryMgmtPage = lazyNamed(() => import('@/features/gallery/pages/GalleryMgmtPage'), 'GalleryMgmtPage');
const EventsMgmtPage = lazyNamed(() => import('@/features/events/pages/EventsMgmtPage'), 'EventsMgmtPage');
const AnnouncementsMgmtPage = lazyNamed(() => import('@/features/announcements/pages/AnnouncementsMgmtPage'), 'AnnouncementsMgmtPage');
const ContactMessagesPage = lazyNamed(() => import('@/features/contact/pages/ContactMessagesPage'), 'ContactMessagesPage');
const MailboxPage = lazyNamed(() => import('@/features/mailbox/pages/MailboxPage'), 'MailboxPage');
const DevotionalsMgmtPage = lazyNamed(() => import('@/features/devotionals/pages/DevotionalsMgmtPage'), 'DevotionalsMgmtPage');
const StaffMgmtPage = lazyNamed(() => import('@/features/staff/pages/StaffMgmtPage'), 'StaffMgmtPage');
const RegistrationsMgmtPage = lazyNamed(() => import('@/features/events/pages/RegistrationsMgmtPage'), 'RegistrationsMgmtPage');
const FinancesPage = lazyNamed(() => import('@/features/finance/pages/FinancesPage'), 'FinancesPage');
const PrayerRequestsPage = lazyNamed(() => import('@/features/followups/pages/FollowUpsPage'), 'PrayerRequestsPage');
const NewcomersPage = lazyNamed(() => import('@/features/followups/pages/FollowUpsPage'), 'NewcomersPage');
const DisciplesPage = lazyNamed(() => import('@/features/followups/pages/FollowUpsPage'), 'DisciplesPage');
const PartnersPage = lazyNamed(() => import('@/features/followups/pages/FollowUpsPage'), 'PartnersPage');
const WorkersMgmtPage = lazyNamed(() => import('@/features/workers/pages/WorkersMgmtPage'), 'WorkersMgmtPage');
const LogsPage = lazyNamed(() => import('@/features/logs/pages/LogsPage'), 'LogsPage');
const HighlightsMgmtPage = lazyNamed(() => import('@/features/highlights/pages/HighlightsMgmtPage'), 'HighlightsMgmtPage');
const AppointmentsMgmtPage = lazyNamed(() => import('@/features/appointments/pages/AppointmentsMgmtPage'), 'AppointmentsMgmtPage');

/** Quiet placeholder while a page's code arrives. */
const PageLoading = () => (
  <div role="status" aria-label="Loading" className="grid min-h-[40vh] place-items-center">
    <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-kfm-navy-ink" />
  </div>
);
/** Keeps the dashboard frame on screen while only the page area waits. */
const page = (el) => <React.Suspense fallback={<PageLoading />}>{el}</React.Suspense>;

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
  mailbox: MailboxPage,
  devotionals: DevotionalsMgmtPage,
  staff: StaffMgmtPage,
  registrations: RegistrationsMgmtPage,
  finances: FinancesPage,
  prayer: PrayerRequestsPage,
  newcomers: NewcomersPage,
  disciples: DisciplesPage,
  partners: PartnersPage,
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
            <Route path="about" element={page(<AboutPage />)} />
            <Route path="sermons" element={page(<SermonsPage />)} />
            <Route path="sermons/:id" element={page(<SermonDetailPage />)} />
            <Route path="events" element={page(<EventsPage />)} />
            <Route path="events/:id" element={page(<EventDetailPage />)} />
            <Route path="gallery" element={page(<GalleryPage />)} />
            <Route path="support" element={page(<GivePage />)} />
            <Route path="give" element={<Navigate to="/support" replace />} />
            <Route path="partnership" element={page(<PartnershipPage />)} />
            <Route path="contact" element={page(<ContactPage />)} />
            <Route path="discipleship" element={page(<DiscipleshipPage />)} />
            <Route path="im-new" element={<Navigate to="/about" replace />} />
          </Route>

          {/* Workers' sign-in: not linked from the public site (address lives in @kfm/shared PORTAL) */}
          <Route path={PORTAL.signIn} element={page(<LoginPage />)} />
          <Route path={PORTAL.choosePassword} element={page(<ChoosePasswordPage />)} />
          <Route path={PORTAL.resetPassword} element={page(<ResetPasswordPage />)} />

          {/* Workers' dashboard — every section is permission-guarded */}
          <Route path="/dashboard" element={page(<DashboardLayout />)}>
            <Route index element={page(<OverviewPage />)} />
            {/* Every worker's own account page, whatever their role */}
            <Route path="account" element={page(<SecurityPage />)} />
            {DASHBOARD_SECTIONS.filter((s) => s.path).map((s) => {
              const Page = DASHBOARD_PAGES[s.key];
              return (
                <Route
                  key={s.key}
                  path={s.path}
                  element={
                    <RequirePermission anyOf={s.anyOf}>{page(<Page />)}</RequirePermission>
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
