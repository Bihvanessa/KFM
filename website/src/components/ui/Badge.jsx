import React from 'react';

export const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-slate-100 text-slate-800 border border-slate-200',
    primary: 'bg-blue-50 text-blue-800 border border-blue-200 font-semibold',
    secondary: 'bg-sky-50 text-sky-800 border border-sky-200 font-semibold',
    accent: 'bg-red-50 text-red-700 border border-red-200 font-bold',
    success: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
    danger: 'bg-red-50 text-red-700 border border-red-200',
    live: 'bg-red-600 text-white font-black tracking-wider animate-pulse shadow-sm'
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium tracking-wide ${variants[variant] || variants.default} ${className}`}>
      {children}
    </span>
  );
};
