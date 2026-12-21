import React from 'react';
import { Link } from 'react-router-dom';

export const EventCard = ({ event, onRegisterClick }) => {
  const dateObj = new Date(event.date);
  const month = !isNaN(dateObj) ? dateObj.toLocaleString('en-US', { month: 'short' }).toUpperCase() : 'NOV';
  const day = !isNaN(dateObj) ? dateObj.getDate() : 15;
  const dayOfWeek = !isNaN(dateObj) ? dateObj.toLocaleString('en-US', { weekday: 'short' }) : 'Sun';

  // Category badge color schemes harmonized with KFM Logo palette
  const getCategoryStyle = (category) => {
    switch (category?.toLowerCase()) {
      case 'worship service':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'bible study':
        return 'bg-sky-50 text-blue-800 border-blue-200';
      case 'fellowship':
        return 'bg-blue-100/70 text-blue-900 border-blue-200';
      case 'special':
      case 'conference':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all p-3.5 sm:p-4.5 flex flex-col sm:flex-row gap-4 items-stretch group">
      
      {/* Left Thumbnail with Date Badge Overlay */}
      <div className="relative w-full sm:w-44 md:w-48 h-44 sm:h-38 rounded-2xl overflow-hidden flex-shrink-0 bg-slate-900 shadow-inner">
        <img
          src={event.banner || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80'}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

        {/* Date Badge Overlay (Top Left of image, exactly like reference) */}
        <div className="absolute top-2.5 left-2.5 bg-black/80 backdrop-blur-md text-white rounded-xl px-2.5 py-1.5 text-center min-w-[48px] shadow-lg border border-white/20">
          <span className="text-[10px] font-black uppercase tracking-wider block text-white/80 leading-tight">
            {month}
          </span>
          <span className="text-xl font-black block leading-none pt-0.5">
            {day}
          </span>
        </div>
      </div>

      {/* Right Content Details */}
      <div className="flex-1 flex flex-col justify-between space-y-2.5 min-w-0">
        <div>
          {/* Category Pill Tag */}
          <div className="mb-1.5">
            <span className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide border ${getCategoryStyle(event.category)}`}>
              {event.category}
            </span>
          </div>

          {/* Event Title */}
          <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-blue-700 transition-colors leading-snug truncate">
            <Link to={`/events/${event.id}`}>{event.title}</Link>
          </h3>

          {/* Date & Time Row */}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mt-1">
            <span className="material-symbols-outlined text-sm text-slate-500">calendar_today</span>
            <span>{dayOfWeek}, {month} {day}, 2026</span>
            <span className="text-slate-300">|</span>
            <span>{event.time}</span>
          </div>

          {/* Location Row */}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mt-0.5">
            <span className="material-symbols-outlined text-sm text-slate-500">location_on</span>
            <span className="truncate">{event.location}</span>
          </div>

          {/* Short Description */}
          <p className="text-xs text-slate-600 line-clamp-2 mt-1.5 font-medium leading-relaxed">
            {event.description}
          </p>
        </div>

        {/* Action Buttons (Dual Pill: Register + More Details) */}
        <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => onRegisterClick(event)}
            className="flex-1 sm:flex-initial px-5 py-2.5 rounded-full bg-kfm-navy hover:bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all touch-target"
          >
            <span className="material-symbols-outlined text-base">person_add</span>
            Register
          </button>

          <Link
            to={`/events/${event.id}`}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-full border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition-all touch-target"
          >
            More Details
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>
      </div>

    </div>
  );
};
