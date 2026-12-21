import React from 'react';

export const StatCard = ({
  title,
  value,
  icon,
  change,
  changeType = 'positive',
  subtitle,
  accent = 'blue',
  progress = 75
}) => {
  // Color configuration mapping aligned to KFM Logo palette
  const colorMap = {
    blue: {
      gradient: 'from-blue-600 via-blue-500 to-sky-400',
      iconBg: 'bg-gradient-to-br from-blue-50 to-sky-50/80 text-blue-700 border-blue-100/90',
      bar: 'bg-gradient-to-r from-blue-600 to-sky-500',
      glow: 'bg-blue-500/5 group-hover:bg-blue-500/10'
    },
    emerald: {
      gradient: 'from-emerald-600 via-emerald-500 to-sky-500',
      iconBg: 'bg-gradient-to-br from-emerald-50 to-blue-50/60 text-emerald-700 border-emerald-100/90',
      bar: 'bg-gradient-to-r from-emerald-600 to-blue-500',
      glow: 'bg-emerald-500/5 group-hover:bg-emerald-500/10'
    },
    amber: {
      gradient: 'from-red-600 via-red-500 to-blue-600',
      iconBg: 'bg-gradient-to-br from-red-50 to-blue-50/60 text-red-600 border-red-100/90',
      bar: 'bg-gradient-to-r from-red-600 to-blue-600',
      glow: 'bg-red-500/5 group-hover:bg-red-500/10'
    },
    indigo: {
      gradient: 'from-kfm-navy via-blue-800 to-blue-600',
      iconBg: 'bg-gradient-to-br from-blue-50 to-slate-100 text-blue-900 border-blue-200/80',
      bar: 'bg-gradient-to-r from-kfm-navy to-blue-600',
      glow: 'bg-blue-600/5 group-hover:bg-blue-600/10'
    }
  };

  const scheme = colorMap[accent] || colorMap.blue;

  const badgeStyles =
    changeType === 'positive'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
      : changeType === 'warning'
      ? 'bg-amber-50 text-amber-700 border-amber-200/80'
      : 'bg-blue-50 text-blue-700 border-blue-200/80';

  const badgeIcon =
    changeType === 'positive'
      ? 'trending_up'
      : changeType === 'warning'
      ? 'priority_high'
      : 'info';

  return (
    <div className="relative group bg-white border border-slate-200/90 hover:border-blue-400/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between">
      {/* Top Accent Gradient Bar */}
      <div className={`absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r ${scheme.gradient}`} />

      {/* Ambient background glow */}
      <div className={`absolute -right-8 -top-8 w-28 h-28 rounded-full blur-2xl transition-all pointer-events-none ${scheme.glow}`} />

      {/* Card Header: Title & App Icon Squircle */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <span className="text-[11px] sm:text-xs font-black text-slate-500 uppercase tracking-wider truncate block">
            {title}
          </span>
          {subtitle && (
            <p className="text-[11px] font-semibold text-slate-400 truncate">
              {subtitle}
            </p>
          )}
        </div>

        <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border shadow-sm flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-all duration-300 ${scheme.iconBg}`}>
          <span className="material-symbols-outlined text-2xl">{icon}</span>
        </div>
      </div>

      {/* Main Metric Value & Trend Badge */}
      <div className="mt-4 pt-2 border-t border-slate-100 flex items-baseline justify-between flex-wrap gap-2">
        <div className="flex items-baseline gap-1.5">
          <h3 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-none">
            {value}
          </h3>
        </div>

        {change && (
          <span className={`inline-flex items-center gap-1 text-[11px] sm:text-xs font-extrabold px-2.5 py-1 rounded-full border shadow-2xs ${badgeStyles}`}>
            <span className="material-symbols-outlined text-xs sm:text-sm">{badgeIcon}</span>
            <span>{change}</span>
          </span>
        )}
      </div>

      {/* Modern App Progress / Live Activity Meter */}
      <div className="mt-3.5 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${scheme.bar}`}
          style={{ width: `${Math.min(100, Math.max(15, progress))}%` }}
        />
      </div>
    </div>
  );
};
