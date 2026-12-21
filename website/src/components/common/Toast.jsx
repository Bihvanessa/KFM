import React from 'react';
import { useApp } from '../../context/AppContext';

export const Toast = () => {
  const { toast } = useApp();

  if (!toast) return null;

  const bgColors = {
    success: 'bg-emerald-900 text-emerald-100 border-emerald-700',
    info: 'bg-secondary text-white border-blue-400',
    warning: 'bg-amber-900 text-amber-100 border-amber-700',
    error: 'bg-red-900 text-red-100 border-red-700'
  };

  const icons = {
    success: 'check_circle',
    info: 'info',
    warning: 'warning',
    error: 'error'
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-50 max-w-sm animate-bounce">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl ${bgColors[toast.type] || bgColors.success}`}>
        <span className="material-symbols-outlined">{icons[toast.type] || 'info'}</span>
        <p className="text-sm font-medium">{toast.message}</p>
      </div>
    </div>
  );
};
