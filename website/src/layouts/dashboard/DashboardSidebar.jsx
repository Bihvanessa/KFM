import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '@/app/AppContext';
import logoImg from '@/assets/logo.jpeg';
import { BRAND, ROLES, sectionsForRole } from '@kfm/shared';

const SECTION_ICONS = {
  overview: 'home',
  highlights: 'auto_awesome',
  appointments: 'event_available',
  sermons: 'play_circle',
  livestream: 'live_tv',
  gallery: 'photo_library',
  events: 'calendar_month',
  announcements: 'campaign',
  messages: 'mail',
  devotionals: 'menu_book',
  staff: 'groups',
  donations: 'volunteer_activism',
  workers: 'how_to_reg',
  logs: 'receipt_long'
};

const ROLE_MENU_TITLE = {
  [ROLES.MEDIA]: 'MEDIA & BROADCAST',
  [ROLES.SECRETARY]: 'SECRETARIAT',
  [ROLES.ASSISTANT_PASTOR]: 'PASTORAL CARE',
  [ROLES.SENIOR_PASTOR]: 'SENIOR PASTOR',
  [ROLES.SYSTEM_ADMIN]: 'SYSTEM ADMINISTRATION'
};

export const DashboardSidebar = ({ mobileOpen, onClose }) => {
  const { currentRole, logoutWorker } = useApp();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logoutWorker();
    navigate('/login');
  };

  // Menu is generated from the shared permission map, so it always matches the route guards.
  const menuGroups = [
    {
      group: ROLE_MENU_TITLE[currentRole] || 'MAIN MENU',
      items: sectionsForRole(currentRole).map(s => ({
        name: s.label,
        path: s.path ? `/dashboard/${s.path}` : '/dashboard',
        icon: SECTION_ICONS[s.key] || 'chevron_right'
      }))
    }
  ];
  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-kfm-navy text-white border-r border-blue-900/50 flex flex-col transition-transform duration-300 transform ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } lg:static lg:z-auto h-screen shadow-2xl`}
      >
        {/* Sidebar Brand Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-600 to-blue-600 p-0.5 shadow-md flex-shrink-0">
              <img src={logoImg} alt="KFM Logo" className="w-full h-full rounded-[14px] object-cover bg-white" />
            </div>
            <div className="overflow-hidden">
              <span className="font-serif font-black text-sm text-white tracking-wide block truncate">
                {BRAND.abbreviation} Global
              </span>
              <span className="text-[10px] text-sky-300 font-extrabold uppercase tracking-wider block">
                Workers' Dashboard
              </span>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 p-1 rounded-lg hover:bg-white/10">
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Navigation items (Matching Reference Sidebar) */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
          {menuGroups.map((group, idx) => (
            <div key={idx} className="space-y-1">
              <h3 className="px-3 text-[10px] font-black text-sky-300/60 tracking-wider uppercase mb-2">
                {group.group}
              </h3>
              {group.items.map(item => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all touch-target ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/50 border-l-2 border-red-400'
                        : 'text-slate-300 hover:text-white hover:bg-white/10'
                    }`
                  }
                >
                  <span className="material-symbols-outlined text-xl">{item.icon}</span>
                  <span className="truncate">{item.name}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Sidebar Bottom: Log Out (Matching Reference Image bottom left) */}
        <div className="p-4 border-t border-white/10 bg-black/20">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 font-bold text-xs sm:text-sm transition-colors"
          >
            <span className="material-symbols-outlined text-xl">logout</span>
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
