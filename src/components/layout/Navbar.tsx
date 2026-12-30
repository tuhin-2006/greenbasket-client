import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { NotificationBell } from '@/components/shared/NotificationBell';
import { Button, Dropdown } from '@/components/ui';
import { gbEase } from '@/constants/motion';
import { authService } from '@/services/authService';
import { getRoleDashboardPath, useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { notify } from '@/utils/toast';
import { cn } from '@/lib/utils';

export function Navbar() {
  const navigate = useNavigate();
  const { user, clearAuth } = useAuthStore();
  const rawCartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const cartCount = user ? rawCartCount : 0;
  const clearCart = useCartStore((state) => state.clearCart);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath = getRoleDashboardPath(user?.role);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local auth state even if API is unreachable
    }
    clearAuth();
    clearCart();
    setMobileOpen(false);
    notify.info('Signed out', 'You have been logged out of GreenBasket.');
    navigate('/');
  };

  const navItems = user
    ? [
        { to: '/', label: 'Home', end: true },
        { to: '/shop', label: 'Shop', end: false },
        { to: dashboardPath, label: 'Dashboard', end: false },
      ]
    : [
        { to: '/', label: 'Home', end: true },
        { to: '/shop', label: 'Shop', end: false },
      ];

  const userInitial = user?.name?.trim().charAt(0).toUpperCase() || 'U';

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 w-full transition-all duration-300',
          scrolled
            ? 'border-b border-white/70 bg-white/85 shadow-[0_10px_30px_-12px_rgba(10,53,36,0.14)] backdrop-blur-xl'
            : 'border-b border-transparent bg-warm-cream/80 backdrop-blur-md',
        )}
      >
        <div className="gb-container flex h-16 items-center justify-between gap-2 sm:h-18 sm:gap-4">
          <Logo showTagline />

          {/* Desktop Center Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'relative rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                    isActive ? 'text-deep-green' : 'text-muted-ink hover:text-ink',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="relative z-10">{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={{ duration: 0.25, ease: gbEase }}
                        className="absolute inset-0 rounded-full bg-forest-50 ring-1 ring-forest-100"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <NotificationBell />
            <Link
              to="/cart"
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-white text-ink transition-all hover:border-forest hover:bg-forest-50 hover:text-forest"
            >
              <ShoppingCart className="h-4.5 w-4.5" />
              <AnimatePresence mode="popLayout">
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.2, ease: gbEase }}
                    className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white"
                  >
                    {cartCount > 99 ? '99+' : cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            {user ? (
              <div className="hidden md:block">
                <Dropdown
                  trigger={
                    <button
                      type="button"
                      className="flex items-center gap-2 rounded-full border border-border-subtle bg-white py-1 pl-1 pr-3 text-sm font-semibold text-ink transition-all hover:border-forest hover:bg-forest-50/40 cursor-pointer"
                    >
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-xs font-bold text-fresh-lime">
                          {userInitial}
                        </span>
                      )}
                      <span className="max-w-[110px] truncate">{user.name}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-ink" />
                    </button>
                  }
                  items={[
                    {
                      label: 'Dashboard',
                      icon: <LayoutDashboard className="h-4 w-4" />,
                      onClick: () => navigate(dashboardPath),
                    },
                    {
                      label: 'Wishlist',
                      icon: <Heart className="h-4 w-4" />,
                      onClick: () => navigate('/wishlist'),
                    },
                    {
                      label: 'Profile',
                      icon: <User className="h-4 w-4" />,
                      onClick: () => navigate(`${dashboardPath}?tab=profile`),
                    },
                    {
                      label: 'Logout',
                      icon: <LogOut className="h-4 w-4" />,
                      danger: true,
                      dividerAbove: true,
                      onClick: handleLogout,
                    },
                  ]}
                />
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="pill" className="h-9 px-5 text-sm">
                    Register
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-white text-ink transition-colors hover:border-forest hover:text-forest md:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Responsive Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile menu"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-deep-green/40 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.26, ease: gbEase }}
              className="absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-[var(--shadow-overlay)]"
            >
              <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
                <Logo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-muted-ink hover:bg-cream-dark hover:text-ink cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-5">
                {user && (
                  <div className="mb-5 flex items-center gap-3 rounded-[var(--radius-md)] bg-forest-50 p-3">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-sm font-bold text-fresh-lime">
                        {userInitial}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                      <p className="truncate text-xs capitalize text-forest">{user.role}</p>
                    </div>
                  </div>
                )}

                <nav className="space-y-1">
                  {navItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between rounded-[var(--radius-md)] px-4 py-2.5 text-sm font-semibold transition-colors',
                          isActive
                            ? 'bg-forest text-white'
                            : 'text-ink hover:bg-forest-50 hover:text-forest',
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                  <NavLink
                    to="/cart"
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between rounded-[var(--radius-md)] px-4 py-2.5 text-sm font-semibold transition-colors',
                        isActive
                          ? 'bg-forest text-white'
                          : 'text-ink hover:bg-forest-50 hover:text-forest',
                      )
                    }
                  >
                    <span>Cart</span>
                    <span className="rounded-full bg-fresh-lime px-2 py-0.5 text-xs font-bold text-deep-green">
                      {cartCount}
                    </span>
                  </NavLink>
                </nav>
              </div>

              <div className="border-t border-border-subtle p-4">
                {user ? (
                  <Button
                    variant="destructive"
                    className="w-full"
                    leftIcon={<LogOut className="h-4 w-4" />}
                    onClick={handleLogout}
                  >
                    Logout
                  </Button>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full">
                        Login
                      </Button>
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)}>
                      <Button className="w-full">Register</Button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
