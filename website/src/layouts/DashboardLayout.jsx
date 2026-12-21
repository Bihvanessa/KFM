import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { DashboardSidebar } from '../components/dashboard/DashboardSidebar';
import { Toast } from '../components/common/Toast';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

export const DashboardLayout = () => {
  const { isAuthenticated } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <DashboardHeader onMobileNavToggle={() => setMobileSidebarOpen(!mobileSidebarOpen)} />
      
      <div className="flex-1 flex overflow-hidden">
        <DashboardSidebar
          mobileOpen={mobileSidebarOpen}
          onClose={() => setMobileSidebarOpen(false)}
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-surface-container-low/40">
          <div className="max-w-7xl mx-auto space-y-6">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </div>
        </main>
      </div>

      <Toast />
    </div>
  );
};
