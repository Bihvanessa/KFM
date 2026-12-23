import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '@/app/AppContext';
import { PORTAL } from '@kfm/shared';
import { isWorkerDevice, useAuth } from '@/app/auth';
import { useNoIndex } from '@/lib/useNoIndex';
import { Skeleton } from '@/features/dashboard/ui/kit';
import { DashboardSidebar } from '@/layouts/dashboard/DashboardSidebar';
import { DashboardTopbar } from '@/layouts/dashboard/DashboardTopbar';
import { CommandPalette } from '@/layouts/dashboard/CommandPalette';
import { Toast } from '@/components/ui/Toast';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

const COLLAPSE_KEY = 'kfm-dash-collapsed';

/** Shimmering outline of the dashboard while the server confirms the sign-in. */
const DashboardLoading = () => (
  <div className="flex min-h-screen gap-3 bg-[#F3F6FA] p-3" aria-busy="true" aria-label="Loading the dashboard">
    <div className="hidden h-[calc(100vh-24px)] w-[268px] rounded-[22px] bg-kfm-navy-ink lg:block" />
    <div className="flex-1 space-y-8">
      <Skeleton className="h-[68px] !rounded-full" />
      <div className="space-y-3 px-4">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-12 w-[60%]" />
      </div>
      <div className="grid grid-cols-2 gap-4 px-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 !rounded-[22px]" />
        ))}
      </div>
    </div>
  </div>
);

export const DashboardLayout = () => {
  const { isAuthenticated } = useApp();
  const auth = useAuth();
  useNoIndex();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const toggleCollapsed = () =>
    setCollapsed((c) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1');
      } catch {
        /* storage blocked: still works for this visit */
      }
      return !c;
    });

  // Ctrl/⌘ + K opens search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // New page: back to top, close the phone menu
  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileOpen(false);
  }, [pathname]);

  // Wait for the server to say who this is, then send people to the right place
  if (auth.status === 'loading') return <DashboardLoading />;
  if (!isAuthenticated || !auth.user) {
    // Workers' own devices go back to sign-in; anyone else just lands on the home page
    return isWorkerDevice() ? <Navigate to={PORTAL.signIn} replace state={{ from: pathname }} /> : <Navigate to="/" replace />;
  }
  if (auth.user.mustChangePassword) return <Navigate to={PORTAL.choosePassword} replace />;

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-kfm-navy-ink">
      <div className="flex gap-3 p-3">
        <DashboardSidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
        />
        <div className="min-w-0 flex-1">
          <DashboardTopbar onMenu={() => setMobileOpen(true)} onSearch={() => setSearchOpen(true)} />
          <main className="mx-auto max-w-[1280px] px-1 pb-16 pt-8 sm:px-4 lg:pt-10">
            <ErrorBoundary>
              <div key={pathname} className="space-y-8">
                <Outlet />
              </div>
            </ErrorBoundary>
          </main>
        </div>
      </div>
      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <Toast />
    </div>
  );
};
