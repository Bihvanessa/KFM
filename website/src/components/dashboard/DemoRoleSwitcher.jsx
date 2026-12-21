import React from 'react';
import { useApp } from '../../context/AppContext';

export const DemoRoleSwitcher = () => {
  const { currentRole, switchRole, ROLES } = useApp();

  return (
    <div className="bg-slate-100 border border-slate-200 rounded-xl p-1.5 flex flex-wrap items-center gap-1.5 shadow-sm">
      <div className="flex items-center gap-1 text-xs font-black text-slate-800 px-2">
        <span className="material-symbols-outlined text-sm text-blue-700">swap_horiz</span>
        <span className="hidden sm:inline">Role Switcher:</span>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {Object.values(ROLES).map((role) => {
          const isCurrent = currentRole === role;
          return (
            <button
              key={role}
              onClick={() => switchRole(role)}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all touch-target ${
                isCurrent
                  ? 'bg-blue-700 text-white shadow-md ring-2 ring-blue-400 font-black'
                  : 'bg-white text-slate-800 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {role}
            </button>
          );
        })}
      </div>
    </div>
  );
};
