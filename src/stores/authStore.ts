import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser, UserRole } from '@/types';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  setAuth: (user: AuthUser, token?: string | null) => void;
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

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      setAuth: (user, token = null) => set({ user, token }),
      clearAuth: () => set({ user: null, token: null }),
      getDashboardPath: () => getRoleDashboardPath(get().user?.role),
    }),
    {
      name: 'greenbasket-auth',
    },
  ),
);
