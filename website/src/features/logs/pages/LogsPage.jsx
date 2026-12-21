import React from 'react';
import { useApp } from '@/app/AppContext';
import { ActivityLogStream } from '@/features/logs/components/ActivityLogStream';
import { ROLES } from '@/features/workers/data/mockUsers';
import { Link } from 'react-router-dom';

export const LogsPage = () => {
  const { currentRole } = useApp();

  const isSeniorPastor = currentRole === ROLES.SENIOR_PASTOR;
  const isAdmin = currentRole === ROLES.SYSTEM_ADMIN;

  // Strict RBAC: Secretaries and Media have NO access to logs
  if (!isSeniorPastor && !isAdmin) {
    return (
      <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center max-w-xl mx-auto space-y-4 shadow-sm">
        <div className="w-16 h-16 bg-red-100 text-red-700 rounded-full flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-3xl">lock</span>
        </div>
        <h2 className="text-xl font-black text-slate-900">Access Restricted</h2>
        <p className="text-xs text-slate-600 font-medium leading-relaxed">
          System and security audit logs are strictly restricted to the <strong>System Administrator</strong> and <strong>Pastoral Oversight</strong>. Your department ({currentRole}) does not have permissions to view system logs.
        </p>
        <Link
          to="/dashboard"
          className="inline-block px-6 py-2.5 rounded-full bg-blue-700 text-white font-bold text-xs hover:bg-blue-800 shadow"
        >
          Return to Department Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl font-black text-slate-900">
          {isSeniorPastor ? 'Apostolic Ministry Milestones & Decision Stream' : 'System Activity & Security Audit Trail'}
        </h1>
        <p className="text-xs text-slate-500">
          {isSeniorPastor
            ? 'Executive oversight of key kingdom activities (disciple enrollments, partnership intents, sermon approvals, worker onboarding).'
            : 'Complete technical, operational, and security audit log for System Administration.'}
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <ActivityLogStream filterTrivial={isSeniorPastor} />
      </div>

    </div>
  );
};
