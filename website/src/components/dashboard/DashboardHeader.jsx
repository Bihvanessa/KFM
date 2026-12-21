import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import logoImg from '../../assets/logo.jpeg';
import pastorPhotoDefault from '../../assets/im1.jpeg';

export const DashboardHeader = ({ onMobileNavToggle }) => {
  const { currentUser, currentRole, logoutWorker } = useApp();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logoutWorker();
    navigate('/login');
  };

  const userPhoto = currentUser?.photo || (currentUser?.name?.includes('Joseph') || currentUser?.role?.includes('Pastor') ? pastorPhotoDefault : null);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-4 lg:px-8 py-2.5 flex items-center justify-between gap-4 shadow-sm">
      
      {/* Left: Mobile Nav Toggle + Brand */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileNavToggle}
          className="lg:hidden p-2 text-slate-800 hover:bg-slate-100 rounded-xl"
          aria-label="Toggle navigation menu"
        >
          <span className="material-symbols-outlined text-2xl">menu</span>
        </button>

        <Link to="/" className="flex items-center gap-2.5">
          <img
            src={logoImg}
            alt="KFM Logo"
            className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-sm"
          />
          <div className="hidden sm:block">
            <h1 className="font-black text-sm md:text-base text-slate-900 leading-tight">
              {currentUser?.department || 'Church Dashboard'}
            </h1>
            <p className="text-[10px] text-blue-700 font-extrabold uppercase tracking-wider">
              Kingdom Fellowship Ministry Global
            </p>
          </div>
        </Link>
      </div>

      {/* Right: Notifications, Pastor Profile with Picture & Sign Out */}
      <div className="flex items-center gap-3 sm:gap-4">
        
        {/* Notification Bell Icon (as in Reference Screen 2) */}
        <button
          className="relative p-2 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="Ministry Notifications"
          aria-label="Notifications"
        >
          <span className="material-symbols-outlined text-2xl text-slate-700">notifications</span>
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
        </button>

        {/* Pastor / Worker Profile Dropdown/Info */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          {userPhoto ? (
            <img
              src={userPhoto}
              alt={currentUser?.name || 'Pastor'}
              className="w-10 h-10 rounded-full object-cover border-2 border-blue-600 shadow-sm flex-shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-blue-700 text-white font-black text-sm flex items-center justify-center shadow-sm flex-shrink-0">
              {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'W'}
            </div>
          )}

          <div className="text-left hidden md:block">
            <div className="flex items-center gap-1">
              <p className="text-sm font-black text-slate-900 leading-tight">
                {currentUser?.name || 'Prophet Joseph Munary'}
              </p>
              <span className="material-symbols-outlined text-base text-slate-400">keyboard_arrow_down</span>
            </div>
            <span className="text-[11px] text-slate-500 font-bold block">
              {currentUser?.role === 'Senior Pastor' ? 'Lead Pastor' : (currentUser?.role || currentRole)}
            </span>
          </div>
        </div>

        {/* Sign Out Button */}
        <button
          onClick={handleSignOut}
          className="p-2 sm:px-3 sm:py-1.5 rounded-full bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 text-xs font-bold transition-colors flex items-center gap-1 border border-slate-200"
          title="Sign Out"
        >
          <span className="material-symbols-outlined text-base">logout</span>
          <span className="hidden lg:inline">Log Out</span>
        </button>
      </div>

    </header>
  );
};
