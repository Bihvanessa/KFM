import React from 'react';
import { NavLink } from 'react-router-dom';

export const MobileBottomNav = () => {
  const items = [
    { name: 'Home', path: '/', icon: 'home' },
    { name: 'Discipleship', path: '/discipleship', icon: 'school', isHighlight: true },
    { name: 'Sermons', path: '/sermons', icon: 'graphic_eq' },
    { name: 'Gallery', path: '/gallery', icon: 'photo_library' },
    { name: 'Events', path: '/events', icon: 'event' }
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-slate-200 shadow-xl">
      <div className="grid grid-cols-5 h-16 max-w-md mx-auto items-center px-1">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center h-full touch-target transition-all ${
                isActive
                  ? 'text-blue-700 font-black scale-105'
                  : item.isHighlight
                  ? 'text-red-600 hover:text-red-700 font-bold'
                  : 'text-slate-600 hover:text-blue-700 font-semibold'
              }`
            }
          >
            <span className="material-symbols-outlined text-2xl">
              {item.icon}
            </span>
            <span className="text-[11px] leading-tight font-bold mt-0.5">{item.name}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
