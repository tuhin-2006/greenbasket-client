import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import {
  CreditCard,
  Heart,
  Home,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Package,
  PlusSquare,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tag,
  User,
  Users,
} from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { NotificationBell } from '@/components/shared/NotificationBell';
import { Button, Sidebar, type SidebarNavItem } from '@/components/ui';
import { PageTransition } from '@/components/common/PageTransition';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { notify } from '@/utils/toast';
import type { UserRole } from '@/types';

const ROLE_MENUS: Record<UserRole, Array<SidebarNavItem & { path: string }>> = {
  admin: [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="h-4 w-4" />,
      path: '/dashboard/admin',
    },
    {
      id: 'managers',
      label: 'Store Managers',
      icon: <Users className="h-4 w-4" />,
      path: '/dashboard/admin?tab=managers',
    },
    {
      id: 'stores',
      label: 'Stores',
      icon: <Store className="h-4 w-4" />,
      path: '/dashboard/admin?tab=stores',
    },
    {
      id: 'users',
      label: 'Users',
      icon: <Users className="h-4 w-4" />,
      path: '/dashboard/admin?tab=users',
    },
    {
      id: 'categories',
      label: 'Categories',
      icon: <Layers className="h-4 w-4" />,
      path: '/dashboard/admin?tab=categories',
    },
    {
      id: 'products',
      label: 'Products',
      icon: <Package className="h-4 w-4" />,
      path: '/dashboard/admin?tab=products',
    },
    {
      id: 'coupons',
      label: 'Coupons',
      icon: <Tag className="h-4 w-4" />,
      path: '/dashboard/admin?tab=coupons',
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: <ShoppingBag className="h-4 w-4" />,
      path: '/dashboard/admin?tab=orders',
    },
    {
      id: 'transactions',
      label: 'Transactions',
      icon: <CreditCard className="h-4 w-4" />,
      path: '/dashboard/admin?tab=transactions',
    },
    {
      id: 'profile',
      label: 'Admin Profile',
      icon: <User className="h-4 w-4" />,
      path: '/dashboard/admin?tab=profile',
    },
  ],
  manager: [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="h-4 w-4" />,
      path: '/dashboard/manager',
    },
    {
      id: 'store',
      label: 'My Store',
      icon: <Store className="h-4 w-4" />,
      path: '/dashboard/manager?tab=store',
    },
    {
      id: 'add-product',
      label: 'Add Product',
      icon: <PlusSquare className="h-4 w-4" />,
      path: '/dashboard/manager?tab=add-product',
    },
    {
      id: 'orders',
      label: 'Manage Orders',
      icon: <Package className="h-4 w-4" />,
      path: '/dashboard/manager?tab=orders',
    },
    {
      id: 'profile',
      label: 'Manager Profile',
      icon: <User className="h-4 w-4" />,
      path: '/dashboard/manager?tab=profile',
    },
  ],
  customer: [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="h-4 w-4" />,
      path: '/dashboard/customer',
    },
    {
      id: 'cart',
      label: 'My Cart',
      icon: <ShoppingCart className="h-4 w-4" />,
      path: '/dashboard/customer?tab=cart',
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      icon: <Heart className="h-4 w-4" />,
      path: '/dashboard/customer?tab=wishlist',
    },
    {
      id: 'orders',
      label: 'My Orders',
      icon: <Package className="h-4 w-4" />,
      path: '/dashboard/customer?tab=orders',
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: <User className="h-4 w-4" />,
      path: '/dashboard/customer?tab=profile',
    },
  ],
};

export function DashboardLayout({ roleOverride }: { roleOverride?: UserRole }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, clearAuth } = useAuthStore();
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const clearCart = useCartStore((state) => state.clearCart);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeRole: UserRole = roleOverride || user?.role || 'customer';
  const menuItems = ROLE_MENUS[activeRole];
  const params = new URLSearchParams(location.search);
  const currentTab = params.get('tab');
  const activeId =
    location.pathname === '/cart'
      ? 'cart'
      : currentTab && menuItems.some((m) => m.id === currentTab)
        ? currentTab
        : 'overview';

  const handleSelect = (id: string) => {
    const target = menuItems.find((item) => item.id === id);
    if (target) navigate(target.path);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local auth state even if API is unreachable
    }
    clearAuth();
    clearCart();
    notify.info('Signed out', 'You have been logged out of GreenBasket.');
    navigate('/');
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-warm-cream text-ink">
      <div className="flex w-full gap-0 lg:items-start lg:gap-5 lg:p-4">
        <Sidebar
          brand={<Logo variant="light" size="sm" />}
          items={menuItems.map((item) => ({
            id: item.id,
            label: item.label,
            icon: item.icon,
            badge: item.id === 'cart' && cartCount > 0 ? cartCount : item.badge,
          }))}
          activeId={activeId}
          onSelect={handleSelect}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          className="lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:self-start"
          footer={
            <div className="space-y-3">
              <div className="rounded-[var(--radius-md)] bg-white/10 p-3 text-xs text-white/80">
                <p className="font-semibold text-white">{user?.name || 'Guest Preview'}</p>
                <p className="mt-0.5 capitalize text-fresh-lime">{activeRole} Dashboard</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-white/80 hover:bg-white/10 hover:text-white"
                leftIcon={<LogOut className="h-4 w-4" />}
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          }
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Utility Bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/70 bg-white/85 px-4 backdrop-blur-xl lg:rounded-[var(--radius-lg)] lg:border lg:px-6 lg:shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open dashboard menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle text-ink hover:bg-forest-50 lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="font-[var(--font-display)] text-sm font-bold capitalize text-deep-green sm:text-base">
                  {activeRole} Workspace
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <NotificationBell />
              <Link to="/">
                <Button variant="ghost" size="sm" leftIcon={<Home className="h-4 w-4" />}>
                  <span className="hidden sm:inline">Storefront</span>
                </Button>
              </Link>
              <Link to={activeRole === 'customer' ? '/dashboard/customer?tab=cart' : '/cart'}>
                <Button variant="outline" size="sm" leftIcon={<ShoppingCart className="h-4 w-4" />}>
                  <span className="hidden sm:inline">Cart</span> ({cartCount})
                </Button>
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:px-2 lg:py-6">
            <AnimatePresence mode="wait">
              <PageTransition key={`${location.pathname}${location.search}`}>
                <Outlet />
              </PageTransition>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
}
