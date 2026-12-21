# GreenBasket — Client

Frontend application for **GreenBasket — Smart Grocery Marketplace & Delivery System**, connecting customers with local grocery stores for effortless browsing, ordering, online payments, and AI-assisted shopping.

## Live URL

- **Live Site:** _TBD (will be updated after deployment)_
- **Backend API Repo:** [tuhin-2006/greenbasket-server](https://github.com/tuhin-2006/greenbasket-server)

## Purpose

GreenBasket solves manual grocery shopping challenges by providing a centralized, responsive web platform where customers can explore stores, search and filter products, manage carts, pay securely, and track orders — while Store Managers and Administrators operate dedicated dashboards.

## Key Features (Planned)

- **Public Storefront:** 3-slide animated hero, dynamic Featured Products, Special Offers, Why Choose GreenBasket, and additional engaging sections.
- **Shop & Product Details:** Category filtering, advanced search, pagination, protected Product Details view with login redirect-back.
- **Authentication:** Email/Password login & registration (with role selection & password rules), Google Social Login, Forgot Password, and persistent private routes.
- **Role-Based Dashboards:**
  - **Customer:** Overview, My Cart, Checkout (delivery form + Stripe / COD + payment callbacks), My Orders, Profile.
  - **Store Manager:** Store-scoped Overview, My Store (edit/delete products), Add Products (Cloudinary upload), Manage Orders, Profile.
  - **Admin:** Platform Overview with MongoDB-aggregated charts, Manage Store Managers, Manage & Filter Transactions, Profile.
- **AI Grocery Shopping Assistant:** Powered by Google Gemini API for product recommendations, alternatives, weekly lists, meal suggestions, and unit guidance.
- **UX Polish:** Loading screens, skeleton loaders, custom 404/Error pages, empty states, responsive mobile/tablet/desktop design, and Motion animations.

## Tech Stack & npm Packages

### Core Dependencies
- `react`, `react-dom`, `react-router-dom`
- `@tanstack/react-query`, `axios`, `zustand`
- `react-hook-form`, `@hookform/resolvers`, `zod`
- `motion`, `lucide-react`, `recharts`, `sonner`
- `clsx`, `tailwind-merge`, `class-variance-authority` (shadcn/ui utilities)

### Development Dependencies
- `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`
- `typescript`, `eslint`, `typescript-eslint`, `prettier`

## Local Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/tuhin-2006/greenbasket-client.git
   cd greenbasket-client
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your public environment variables:
   ```bash
   cp .env.example .env
   ```
3. Start the development server (`http://localhost:5173`):
   ```bash
   npm run dev
   ```

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `5173` |
| `npm run build` | Type-check and build production bundle |
| `npm run preview` | Preview production build locally |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run lint` | Run ESLint |
| `npm run format` | Format source files with Prettier |

## Environment Security

Never store private API secrets, database credentials, or secret keys in client `.env` files. Only public `VITE_*` variables belong here.
