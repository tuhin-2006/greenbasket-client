import { create } from 'zustand';
import type { AuthUser, UserRole } from '@/types';

const TOKEN_STORAGE_KEY = 'gb_access_token';
const REFRESH_TOKEN_STORAGE_KEY = 'gb_refresh_token';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isHydrating: boolean;
  setAuth: (user: AuthUser, accessToken?: string | null, refreshToken?: string | null) => void;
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

function readStoredToken(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStoredToken(key: string, value: string | null): void {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

// Supports both HTTP-only cookies AND Bearer/refresh token fallback for cross-origin deployments
export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  accessToken: readStoredToken(TOKEN_STORAGE_KEY),
  refreshToken: readStoredToken(REFRESH_TOKEN_STORAGE_KEY),
  isHydrating: true,
  setAuth: (user, accessToken, refreshToken) => {
    const nextToken = accessToken !== undefined ? accessToken : get().accessToken;
    const nextRefresh = refreshToken !== undefined ? refreshToken : get().refreshToken;
    writeStoredToken(TOKEN_STORAGE_KEY, nextToken);
    writeStoredToken(REFRESH_TOKEN_STORAGE_KEY, nextRefresh);
    set({ user, accessToken: nextToken, refreshToken: nextRefresh, isHydrating: false });
  },
  setHydrating: (isHydrating) => set({ isHydrating }),
  clearAuth: () => {
    writeStoredToken(TOKEN_STORAGE_KEY, null);
    writeStoredToken(REFRESH_TOKEN_STORAGE_KEY, null);
    set({ user: null, accessToken: null, refreshToken: null, isHydrating: false });
  },
  getDashboardPath: () => getRoleDashboardPath(get().user?.role),
}));
