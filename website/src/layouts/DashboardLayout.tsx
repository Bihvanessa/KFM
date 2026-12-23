import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '@/app/AppContext';
import { DashboardSidebar } from '@/layouts/dashboard/DashboardSidebar';
import { DashboardTopbar } from '@/layouts/dashboard/DashboardTopbar';
import { CommandPalette } from '@/layouts/dashboard/CommandPalette';
import { Toast } from '@/components/ui/Toast';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

const COLLAPSE_KEY = 'kfm-dash-collapsed';

export const DashboardLayout = () => {
  const { isAuthenticated } = useApp();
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

  if (!isAuthenticated) return <Navigate to="/login" replace />;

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
