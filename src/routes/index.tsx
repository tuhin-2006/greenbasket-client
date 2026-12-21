import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LoadingScreen } from '@/components/common/LoadingScreen';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { ScrollToTop } from '@/components/common/ScrollToTop';
import { RoutePlaceholder } from '@/components/shared/RoutePlaceholder';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { PublicLayout } from '@/layouts/PublicLayout';

const HomePage = lazy(() => import('@/pages/public/HomePage'));
const ShopPage = lazy(() => import('@/pages/public/ShopPage'));
const ProductDetailsPage = lazy(() => import('@/pages/public/ProductDetailsPage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const DesignSystemPage = lazy(() => import('@/pages/public/DesignSystemPage'));
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage'));

export function AppRoutes() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Public Storefront Layout */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route
              path="/products/:id"
              element={
                <ProtectedRoute>
                  <ProductDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/cart"
              element={
                <RoutePlaceholder
                  title="Shopping Cart"
                  description="Connected to the dynamic Zustand cart store shown in the Navbar badge. Full cart item controls and checkout flow will be built in the Cart & Checkout phase."
                  layoutLabel="PublicLayout"
                />
              }
            />
            <Route path="/design-system" element={<DesignSystemPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Auth Layout */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          {/* Role-Based Protected Dashboard Layouts */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <DashboardLayout roleOverride="customer" />
              </ProtectedRoute>
            }
          >
            <Route
              path="/dashboard/customer"
              element={
                <RoutePlaceholder
                  title="Customer Dashboard"
                  description="Responsive DashboardLayout with mobile sidebar drawer and dynamic cart counter."
                  layoutLabel="DashboardLayout (Customer)"
                />
              }
            />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <DashboardLayout roleOverride="manager" />
              </ProtectedRoute>
            }
          >
            <Route
              path="/dashboard/manager"
              element={
                <RoutePlaceholder
                  title="Store Manager Dashboard"
                  description="Store-scoped workspace ready for product management, inventory controls, and order status updates."
                  layoutLabel="DashboardLayout (Manager)"
                />
              }
            />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout roleOverride="admin" />
              </ProtectedRoute>
            }
          >
            <Route
              path="/dashboard/admin"
              element={
                <RoutePlaceholder
                  title="Admin Dashboard"
                  description="Platform administration workspace ready for store manager activation, transaction filters, and aggregated analytics."
                  layoutLabel="DashboardLayout (Admin)"
                />
              }
            />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
