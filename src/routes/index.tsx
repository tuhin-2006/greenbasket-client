import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LoadingScreen } from '@/components/common/LoadingScreen';
import { ScrollToTop } from '@/components/common/ScrollToTop';
import { RoutePlaceholder } from '@/components/shared/RoutePlaceholder';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { PublicLayout } from '@/layouts/PublicLayout';

const HomePage = lazy(() => import('@/pages/public/HomePage'));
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
            <Route
              path="/products/:id"
              element={
                <RoutePlaceholder
                  title="Product Details"
                  description="Protected Product Details view (full nutrition/description, store info, discounted pricing, and Add to Cart) will connect to the live backend API in the Shop & Details phase."
                  layoutLabel="PublicLayout"
                />
              }
            />
            <Route
              path="/shop"
              element={
                <RoutePlaceholder
                  title="Grocery Shop"
                  description="This route uses the shared PublicLayout. Dynamic product cards, advanced search, category filtering, and pagination will connect here once the backend catalog is wired."
                  layoutLabel="PublicLayout"
                />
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
            <Route
              path="/login"
              element={
                <RoutePlaceholder
                  title="Sign In"
                  description="AuthLayout is ready with responsive brand showcase and smooth transitions. The login form with JWT & Google Sign-In connects in the Authentication phase."
                  layoutLabel="AuthLayout"
                />
              }
            />
            <Route
              path="/register"
              element={
                <RoutePlaceholder
                  title="Create Account"
                  description="AuthLayout is ready for role-aware Customer and Store Manager registration with Zod validation."
                  layoutLabel="AuthLayout"
                />
              }
            />
          </Route>

          {/* Role-Based Dashboard Layouts */}
          <Route element={<DashboardLayout roleOverride="customer" />}>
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

          <Route element={<DashboardLayout roleOverride="manager" />}>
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

          <Route element={<DashboardLayout roleOverride="admin" />}>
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
