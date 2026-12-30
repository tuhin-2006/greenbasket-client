import { useEffect, type ReactNode } from 'react';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';

export function AuthBootstrap({ children }: { children: ReactNode }) {
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    let active = true;
    authService
      .getMe()
      .then((user) => {
        if (active) setAuth(user);
      })
      .catch(() => {
        if (active) {
          clearAuth();
          clearCart();
        }
      });

    return () => {
      active = false;
    };
  }, [setAuth, clearAuth, clearCart]);

  return <>{children}</>;
}
