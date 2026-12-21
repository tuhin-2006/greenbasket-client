import { create } from 'zustand';
import type { AuthUser, UserRole } from '@/types';

interface AuthState {
  user: AuthUser | null;
  isHydrating: boolean;
  setAuth: (user: AuthUser) => void;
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

// Session is stored securely in HTTP-only cookies and hydrated via /api/auth/me
export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  isHydrating: true,
  setAuth: (user) => set({ user, isHydrating: false }),
  setHydrating: (isHydrating) => set({ isHydrating }),
  clearAuth: () => set({ user: null, isHydrating: false }),
  getDashboardPath: () => getRoleDashboardPath(get().user?.role),
}));
