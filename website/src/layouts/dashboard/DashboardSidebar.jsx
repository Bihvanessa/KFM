import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '@/app/AppContext';
import logoImg from '@/assets/logo.jpeg';
import { ROLES, DEPARTMENTS } from '@/features/workers/data/mockUsers';

export const DashboardSidebar = ({ mobileOpen, onClose }) => {
  const { currentUser, currentRole, logoutWorker } = useApp();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logoutWorker();
    navigate('/login');
  };

  const isMedia = currentUser?.department === DEPARTMENTS.MEDIA || currentRole === ROLES.MEDIA;
  const isSecretary = currentUser?.department === DEPARTMENTS.SECRETARIAT || currentRole === ROLES.SECRETARY;
  const isIntercession = currentUser?.department === DEPARTMENTS.INTERCESSION || currentRole === ROLES.INTERCESSION;
  const isPastoral = currentUser?.department === DEPARTMENTS.PASTORAL || currentRole === ROLES.ASSISTANT_PASTOR;
  const isSeniorPastor = currentUser?.department === DEPARTMENTS.EXECUTIVE || currentRole === ROLES.SENIOR_PASTOR;
  const isAdmin = currentUser?.department === DEPARTMENTS.ADMIN || currentRole === ROLES.SYSTEM_ADMIN;

  // Specific, Department-Tailored Navigation Menus matching reference design
  const getDepartmentMenuItems = () => {
    // 1. LEAD PASTOR / SENIOR PASTOR (Matching Reference Screen 2: Dashboard, Members, Events, Sermons, Finances, Reports, Messages, Settings)
    if (isSeniorPastor) {
      return [
        {
          group: 'MAIN MENU',
          items: [
            { name: 'Dashboard', path: '/dashboard', icon: 'home' },
            { name: 'Members & Disciples', path: '/dashboard/devotionals', icon: 'group' },
            { name: 'Events & Vigils', path: '/dashboard/events', icon: 'calendar_month' },
            { name: 'Sermons Archive', path: '/dashboard/sermons', icon: 'play_circle' },
            { name: 'Finances & Giving', path: '/dashboard/donations', icon: 'volunteer_activism' },
            { name: 'Reports & Logs', path: '/dashboard/logs', icon: 'bar_chart' },
            { name: 'Messages & Directives', path: '/dashboard/announcements', icon: 'mail' },
            { name: 'Pastoral Staff', path: '/dashboard/staff', icon: 'settings' }
          ]
        }
      ];
    }

    // 2. SECRETARIAT (FINANCES & TREASURY STEWARDSHIP)
    if (isSecretary) {
      return [
        {
          group: 'FINANCIAL SECRETARY',
          items: [
            { name: 'Dashboard', path: '/dashboard', icon: 'home' },
            { name: 'Finances & Tithes', path: '/dashboard/donations', icon: 'account_balance' },
            { name: 'Audit Reports', path: '/dashboard/donations', icon: 'receipt_long' }
          ]
        }
      ];
    }

    // 3. MEDIA & TECH DEPARTMENT
    if (isMedia) {
      return [
        {
          group: 'MEDIA & BROADCAST',
          items: [
            { name: 'Dashboard', path: '/dashboard', icon: 'home' },
            { name: 'Service Gallery', path: '/dashboard/gallery', icon: 'photo_library' },
            { name: 'Sermons Archive', path: '/dashboard/sermons', icon: 'play_circle' },
            { name: 'Announcements', path: '/dashboard/announcements', icon: 'campaign' }
          ]
        }
      ];
    }

    // 4. WATCHMEN & INTERCESSION
    if (isIntercession) {
      return [
        {
          group: 'WATCHMEN & PRAYER',
          items: [
            { name: 'Dashboard', path: '/dashboard', icon: 'home' },
            { name: 'Prayer Vigils', path: '/dashboard/events', icon: 'record_voice_over' },
            { name: 'Fasting Decrees', path: '/dashboard/announcements', icon: 'hourglass_empty' }
          ]
        }
      ];
    }

    // 5. PASTORAL & DISCIPLESHIP
    if (isPastoral) {
      return [
        {
          group: 'PASTORAL CARE',
          items: [
            { name: 'Dashboard', path: '/dashboard', icon: 'home' },
            { name: 'Discipleship Articles', path: '/dashboard/devotionals', icon: 'menu_book' },
            { name: 'Pastoral Team', path: '/dashboard/staff', icon: 'groups' }
          ]
        }
      ];
    }

    // 6. SYSTEM ADMINISTRATOR
    if (isAdmin) {
      return [
        {
          group: 'SYSTEM ADMINISTRATION',
          items: [
            { name: 'Dashboard', path: '/dashboard', icon: 'home' },
            { name: 'Worker Approvals', path: '/dashboard/workers', icon: 'how_to_reg' },
            { name: 'Audit & System Logs', path: '/dashboard/logs', icon: 'receipt_long' },
            { name: 'Service Gallery', path: '/dashboard/gallery', icon: 'photo_library' },
            { name: 'Events Roster', path: '/dashboard/events', icon: 'event' }
          ]
        }
      ];
    }

    // Fallback default
    return [
      {
        group: 'MAIN MENU',
        items: [
          { name: 'Dashboard', path: '/dashboard', icon: 'home' }
        ]
      }
    ];
  };

  const menuGroups = getDepartmentMenuItems();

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
                Kingdom Fire
              </span>
              <span className="text-[10px] text-sky-300 font-extrabold uppercase tracking-wider block">
                Ministry Global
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
