import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Permission, Role } from '@kfm/shared';
import { api, UNAUTHORIZED_EVENT } from '@/lib/api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  /** The main position */
  role: Role;
  /** Every position held, the main one first (e.g. System Admin and Media Team) */
  roles: Role[];
  /** A position they applied for, waiting for the System Admin */
  roleRequest: { role: Role; note: string; at: string } | null;
  department: string;
  photo: string | null;
  mustChangePassword: boolean;
  permissions: Permission[];
}

type Status = 'loading' | 'signedOut' | 'signedIn';

interface AuthValue {
  status: Status;
  user: AuthUser | null;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  /** currentPassword is only needed when not on a temporary password. */
  changePassword: (newPassword: string, currentPassword?: string) => Promise<AuthUser>;
  forgotPassword: (email: string) => Promise<string>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  /** Ask the System Admin to also serve in another position. */
  applyForPosition: (role: Role, note?: string) => Promise<AuthUser>;
  withdrawPositionRequest: () => Promise<AuthUser>;
  /** Ask the server again who is signed in (e.g. after the admin changed their own positions). */
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

/**
 * Remembers that a worker has signed in on this browser, only so that opening /dashboard
 * after the session ends leads back to the sign-in page. Visitors who never signed in are
 * sent to the home page instead, so the dashboard never points strangers to the sign-in page.
 * This is about directions, not access: the server checks every request.
 */
const DEVICE_MARK = 'kfm-worker-device';
const markWorkerDevice = () => {
  try {
    localStorage.setItem(DEVICE_MARK, '1');
  } catch {
    /* private mode: fine */
  }
};
export const isWorkerDevice = () => {
  try {
    return localStorage.getItem(DEVICE_MARK) === '1';
  } catch {
    return false;
  }
};

/**
 * The signed-in worker, as the server says. The website never decides who someone is
 * or what they may do: it only shows what the server allows.
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);

  const setSignedIn = (u: AuthUser) => {
    markWorkerDevice();
    setUser(u);
    setStatus('signedIn');
    return u;
  };
  const setSignedOut = useCallback(() => {
    setUser(null);
    setStatus('signedOut');
  }, []);

  // Ask the server once when the site opens
  useEffect(() => {
    api<{ user: AuthUser }>('/auth/me')
      .then(({ user }) => setSignedIn(user))
      .catch(setSignedOut);
  }, [setSignedOut]);

  // Any request that finds the session gone signs the page out
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, setSignedOut);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, setSignedOut);
  }, [setSignedOut]);

  const value = useMemo<AuthValue>(
    () => ({
      status,
      user,
      signIn: async (email, password) => setSignedIn((await api<{ user: AuthUser }>('/auth/login', { body: { email, password } })).user),
      signOut: async () => {
        await api('/auth/logout', { body: {} }).catch(() => {});
        setSignedOut();
      },
      changePassword: async (newPassword, currentPassword) =>
        setSignedIn((await api<{ user: AuthUser }>('/auth/password', { body: { newPassword, currentPassword } })).user),
      forgotPassword: async (email) => (await api<{ message: string }>('/auth/forgot', { body: { email } })).message,
      resetPassword: async (token, newPassword) => {
        await api('/auth/reset', { body: { token, newPassword } });
      },
      applyForPosition: async (role, note) =>
        setSignedIn((await api<{ user: AuthUser }>('/auth/position-request', { body: { role, note } })).user),
      withdrawPositionRequest: async () =>
        setSignedIn((await api<{ user: AuthUser }>('/auth/position-request', { method: 'DELETE' })).user),
      refreshUser: async () => {
        setSignedIn((await api<{ user: AuthUser }>('/auth/me')).user);
      },
    }),
    [status, user, setSignedOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
