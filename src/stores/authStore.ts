import { create } from 'zustand';
import type { AuthUser, UserRole } from '@/types';

const TOKEN_STORAGE_KEY = 'gb_access_token';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isHydrating: boolean;
  setAuth: (user: AuthUser, accessToken?: string | null) => void;
  setHydrating: (hydrating: boolean) => void;
  clearAuth: () => void;
  getDashboardPath: () => string;
}

export const getRoleDashboardPath = (role?: UserRole): string => {
  switch (role) {
    case 'admin':
      return '/dashboard/admin';
    case 'manager':
      return '/dashboard/manager';
    default:
      return '/dashboard/customer';
  }
};

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

// Supports both HTTP-only cookies AND Bearer token fallback for cross-origin deployments
export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  accessToken: readStoredToken(),
  isHydrating: true,
  setAuth: (user, accessToken) => {
    const nextToken = accessToken !== undefined ? accessToken : get().accessToken;
    try {
      if (nextToken) localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      else localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    set({ user, accessToken: nextToken, isHydrating: false });
  },
  setHydrating: (isHydrating) => set({ isHydrating }),
  clearAuth: () => {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    set({ user: null, accessToken: null, isHydrating: false });
  },
  getDashboardPath: () => getRoleDashboardPath(get().user?.role),
}));
