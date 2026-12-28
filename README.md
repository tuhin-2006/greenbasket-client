# GreenBasket — Client

Frontend web application for **GreenBasket — Smart Grocery Marketplace & Delivery System**, built with React, Vite, TypeScript, and Tailwind CSS.

## Project Links

- **Live Website:** [https://greenbasket-client-self.vercel.app](https://greenbasket-client-self.vercel.app)
- **Live API:** [https://server-taupe-theta-15.vercel.app/api/health](https://server-taupe-theta-15.vercel.app/api/health)
- **Client Repository:** [https://github.com/tuhin-2006/greenbasket-client](https://github.com/tuhin-2006/greenbasket-client)
- **Server Repository:** [https://github.com/tuhin-2006/greenbasket-server](https://github.com/tuhin-2006/greenbasket-server)

## Overview

GreenBasket connects **Customers**, **Store Managers**, and **Administrators** in a single responsive grocery marketplace. Customers browse stores, search and filter products, build carts, pay securely via Stripe Test Mode or Cash on Delivery, track orders, and chat with a catalogue-grounded Google Gemini AI shopping assistant.

## Key Features

- **Editorial Public Storefront:** 3-slide animated Hero Slider, Categories, dynamic Featured Products, Special Offers, Why Choose GreenBasket, How It Works, Popular Stores, Freshness Guarantee, and clearly labeled illustrative Testimonials.
- **Shop & Protected Product Details:** Debounced search, shareable URL query filters (category, store, min/max price, discounts, in stock), sorting, server-side pagination, image gallery, stock-safe quantity selector, and related products.
- **Authentication & RBAC:** Email/Password Login & Registration (Customer or pending Store Manager), live password rules checklist (min 6 chars, uppercase, lowercase), Forgot/Reset Password, Google OAuth button, HTTP-only cookie session hydration on reload, and role-protected routes.
- **Cart, Multi-Store Checkout & Payments:** MongoDB-synced cart, multi-store order splitting, idempotency protection against duplicate orders, Delivery Address form, Stripe Test Mode checkout + Cash on Delivery, and verified `/payment/success`, `/payment/fail`, and `/payment/cancel` callbacks.
- **Role-Based Dashboards (with Recharts):**
  - **Customer:** Overview KPIs, Recent Orders, My Orders (details modal, cancel, Stripe **Pay Now** retry), Wishlist, Profile & Saved Addresses.
  - **Store Manager:** 8 dynamic KPIs, Inventory/Order charts, My Store (edit store details, edit/delete/filter/paginate products), Add Product with Cloudinary upload & featured toggle, Manage Orders (details modal + status transitions), Profile.
  - **Admin:** 8 dynamic KPIs, Revenue/Category/Order charts, Manage Store Managers, Stores, Users, Categories (active/inactive toggle), Products, Coupons, Transactions (filter + paginate), Profile, with delete confirmations.
- **Bonus Features:** Dedicated **Wishlist** page, **Coupon & Discount System** validated on the server at checkout, **Verified-Purchase Product Reviews & Ratings**, and MongoDB-backed **Footer Newsletter** subscription.
- **AI Grocery Shopping Assistant:** Floating Google Gemini chatbot displaying verified MongoDB product recommendation cards (with View Details & Add to Cart).
- **Notifications & Polish:** MongoDB-backed NotificationBell dropdown, custom 404 page, global ErrorBoundary, skeleton loaders, empty states, Motion animations (`prefers-reduced-motion` aware), and current X logo in the Footer.

## Technologies & Packages

- **Core:** `react`, `react-dom`, `react-router-dom`, `@tanstack/react-query`, `axios`, `zustand`
- **Forms & Validation:** `react-hook-form`, `@hookform/resolvers`, `zod`
- **UI & Charts:** `tailwindcss`, `@tailwindcss/vite`, `motion`, `lucide-react`, `recharts`, `sonner`, `clsx`, `tailwind-merge`, `class-variance-authority`
- **Tooling:** `vite`, `typescript`, `eslint`, `typescript-eslint`, `prettier`

## Installation & Local Development

```bash
git clone https://github.com/tuhin-2006/greenbasket-client.git
cd greenbasket-client
npm install
cp .env.example .env
npm run dev
```

Runs at `http://localhost:5173`.

## Environment Variables (`client/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=GreenBasket
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

> **Security:** Never place private keys (`STRIPE_SECRET_KEY`, `GEMINI_API_KEY`, `MONGODB_URI`, etc.) in client `.env` files.

## Deployment (Vercel)

1. Import `tuhin-2006/greenbasket-client` in Vercel.
2. Build Command: `npm run build` · Output Directory: `dist`.
3. Add `VITE_API_BASE_URL` pointing to your deployed server `/api` URL, plus public keys.
4. `vercel.json` is already included with SPA rewrite rules so reloading any route never throws a `404`.
