import { useEffect, type ReactNode } from 'react';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/stores/authStore';

export function AuthBootstrap({ children }: { children: ReactNode }) {
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  useEffect(() => {
    let active = true;
    authService
      .getMe()
      .then((user) => {
        if (active) setAuth(user);
      })
      .catch(() => {
        if (active) clearAuth();
      });

    return () => {
      active = false;
    };
  }, [setAuth, clearAuth]);

  return <>{children}</>;
}
