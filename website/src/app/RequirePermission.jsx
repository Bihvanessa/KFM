import React from 'react';
import { Navigate } from 'react-router-dom';
import { can } from '@kfm/shared';
import { useApp } from '@/app/AppContext';

/**
 * Blocks a dashboard route unless the signed-in role has one of `anyOf`.
 * UX only — real enforcement must come from Supabase RLS.
 */
export const RequirePermission = ({ anyOf, children }) => {
  const { currentRoles } = useApp();
  if (!can(currentRoles, ...anyOf)) return <Navigate to="/dashboard" replace />;
  return children;
};
