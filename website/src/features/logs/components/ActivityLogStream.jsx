import React, { useState } from 'react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';
import { ROLES } from '@/features/workers/data/mockUsers';

export const ActivityLogStream = ({ limit, filterTrivial = false }) => {
  const { logs, currentRole } = useApp();
  const [selectedFilter, setSelectedFilter] = useState('all');

  const isSeniorPastor = currentRole === ROLES.SENIOR_PASTOR;
  const shouldFilterTrivial = filterTrivial || isSeniorPastor;

  // Filter out mundane routine logs (login/logout) when viewing as Pastor or when filter is enabled
  const filteredLogs = logs.filter(log => {
    const isTrivial = log.action === 'Worker Login' ||
                      log.action === 'Worker Logout' ||
                      log.action === 'Demo Login' ||
                      log.action.includes('Signed in') ||
                      log.action.includes('Signed out');
    
    if (shouldFilterTrivial && isTrivial) {
      return false;
    }

    if (selectedFilter === 'milestones') {
      return !isTrivial;
    }

    return true;
  });

  const displayLogs = limit ? filteredLogs.slice(0, limit) : filteredLogs;

  const getLogIcon = (action) => {
    if (action.includes('Disciple')) return 'school';
    if (action.includes('Partner')) return 'handshake';
    if (action.includes('Worker Approved')) return 'how_to_reg';
    if (action.includes('sermon') || action.includes('Video')) return 'graphic_eq';
    if (action.includes('Financial') || action.includes('Donation')) return 'account_balance';
    if (action.includes('event')) return 'event';
    if (action.includes('Login') || action.includes('Logout')) return 'lock';
    return 'history';
  };

  return (
    <div className="space-y-4">
      
      {/* Filter toolbar (visible for System Admin) */}
      {!isSeniorPastor && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">
            Log Stream Filter:
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSelectedFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                selectedFilter === 'all'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Activity (Technical)
            </button>
            <button
              onClick={() => setSelectedFilter('milestones')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                selectedFilter === 'milestones'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Major Milestones Only
            </button>
          </div>
        </div>
      )}

      {isSeniorPastor && (
        <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-2xl flex items-center gap-2 text-xs font-semibold text-blue-900">
          <span className="material-symbols-outlined text-base text-blue-700">verified</span>
          <span>Filtered Apostolic Stream: Displaying key ministry milestones, disciple enrollments, and executive decisions. (Mundane login/logout traces omitted)</span>
        </div>
      )}

      {displayLogs.length === 0 ? (
        <p className="text-sm text-slate-500 italic p-6 text-center">No activity records match criteria.</p>
      ) : (
        <div className="space-y-3">
          {displayLogs.map((log) => (
            <div
              key={log.id}
              className="p-4 bg-white border border-slate-200 rounded-2xl flex items-start justify-between gap-4 shadow-sm hover:border-blue-300 transition-colors"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0 mt-0.5 border border-blue-100">
                  <span className="material-symbols-outlined text-lg">{getLogIcon(log.action)}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-black text-sm sm:text-base text-slate-900">{log.user}</span>
                    <Badge variant="secondary" className="text-xs py-0.5 px-2.5 font-bold">{log.role}</Badge>
                    <span className="font-extrabold text-xs sm:text-sm text-blue-700">{log.action}</span>
                  </div>
                  <p className="font-bold text-sm text-slate-800 mt-1">{log.entity}</p>
                  <p className="text-slate-600 text-xs sm:text-sm mt-0.5 font-medium leading-relaxed">{log.description}</p>
                </div>
              </div>
              <span className="text-xs text-slate-400 font-mono whitespace-nowrap pt-0.5">{log.timestamp}</span>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
