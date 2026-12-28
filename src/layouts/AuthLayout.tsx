import { Link, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { ArrowLeft, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { PageTransition } from '@/components/common/PageTransition';

const HIGHLIGHTS = [
  { icon: <Truck className="h-4 w-4" />, text: 'Same-day delivery from local stores' },
  { icon: <ShieldCheck className="h-4 w-4" />, text: 'Secure checkout & real-time order tracking' },
  { icon: <Sparkles className="h-4 w-4" />, text: 'AI-powered weekly grocery recommendations' },
];

export function AuthLayout() {
  const location = useLocation();

  return (
    <div className="grid min-h-screen bg-warm-cream lg:grid-cols-12">
      {/* Left Brand Showcase (Desktop) */}
      <aside className="gb-hero-surface relative hidden overflow-hidden p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <div className="relative z-10">
          <Logo variant="light" showTagline />
        </div>

        <div className="relative z-10 my-auto space-y-6 py-10">
          <div className="overflow-hidden rounded-[var(--radius-xl)] shadow-[0_28px_60px_-16px_rgba(0,0,0,0.5)] ring-1 ring-white/20">
            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80"
              alt="Fresh vegetables and groceries at a local market"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div>
            <h2 className="font-[var(--font-display)] text-3xl font-extrabold leading-tight tracking-tight text-white">
              Smarter grocery shopping starts here.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/78">
              Connect with neighborhood grocery stores, compare fresh produce, and get doorstep
              delivery without the hassle.
            </p>
          </div>
          <ul className="space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item.text}
                className="gb-glass-dark flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm text-white/90"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-fresh-lime/20 text-fresh-lime">
                  {item.icon}
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-white/55">
          &copy; {new Date().getFullYear()} GreenBasket. All rights reserved.
        </p>

        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-fresh-lime/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-forest/70 blur-3xl" />
      </aside>

      {/* Right Auth Content */}
      <div className="flex flex-col lg:col-span-7">
        <div className="flex items-center justify-between px-6 py-5 sm:px-10">
          <div className="lg:hidden">
            <Logo size="sm" />
          </div>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-muted-ink transition-colors hover:bg-forest-50 hover:text-forest"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>

        <main className="flex flex-1 items-center justify-center px-6 pb-12 sm:px-10">
          <div className="w-full max-w-md">
            <AnimatePresence mode="wait">
              <PageTransition key={location.pathname}>
                <Outlet />
              </PageTransition>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
