import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { AnimatedCounter, Badge, Button } from '@/components/ui';
import { gbEase } from '@/constants/motion';

interface HeroSlide {
  id: string;
  eyebrow: string;
  heading: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
  image: string;
  alt: string;
  highlight: string;
  floatLabel: string;
  floatValue: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'fresh-harvest',
    eyebrow: 'Morning Harvest · Local Stores',
    heading: 'Farm-fresh groceries, delivered before dinner.',
    description:
      'Browse crisp organic vegetables, seasonal fruits, and daily staples sourced directly from trusted neighborhood grocers.',
    ctaLabel: 'Shop Fresh Now',
    ctaTo: '/shop',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=85',
    alt: 'Fresh organic vegetables and greens arranged cleanly at a market',
    highlight: 'Same-day delivery in 45–60 mins',
    floatLabel: 'Organic Quality',
    floatValue: '100% Fresh',
  },
  {
    id: 'weekly-savings',
    eyebrow: 'Smart Weekly Savings',
    heading: 'Everyday essentials at honest market prices.',
    description:
      'Compare discounts across local stores, build your weekly basket in minutes, and save more on pantry and dairy staples.',
    ctaLabel: 'Explore Offers',
    ctaTo: '/shop?hasDiscount=true',
    image:
      'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1400&q=85',
    alt: 'Colorful assortment of fresh seasonal fruits in wooden crates',
    highlight: 'Up to 25% off seasonal picks',
    floatLabel: 'Weekly Savings',
    floatValue: 'Up to 25% Off',
  },
  {
    id: 'artisan-bakery',
    eyebrow: 'Warm From The Oven',
    heading: 'Artisan bakery, dairy & pantry favorites.',
    description:
      'From crusty sourdough loaves to farm eggs and cold-pressed juices — curated quality packed carefully for your kitchen.',
    ctaLabel: 'Shop Now',
    ctaTo: '/shop?category=Bakery',
    image:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1400&q=85',
    alt: 'Freshly baked artisan sourdough bread and pastries',
    highlight: 'Hand-picked freshness guarantee',
    floatLabel: 'Baked Daily',
    floatValue: '6:00 AM Fresh',
  },
];

export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const activeSlide = SLIDES[activeIndex];

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <section
      className="gb-container pt-4 sm:pt-6"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured grocery promotions"
    >
      <div className="gb-hero-surface relative overflow-hidden rounded-[var(--radius-xl)] shadow-[var(--shadow-overlay)] ring-1 ring-white/10">
        {/* Ambient Decorative Botanical Light Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-fresh-lime/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-emerald-400/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Background Slides */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0.25, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.58, ease: gbEase }}
            className="relative grid min-h-[480px] items-center gap-6 lg:min-h-[560px] lg:grid-cols-12"
          >
            {/* Left Copy */}
            <div className="relative z-10 flex flex-col justify-center p-6 pb-14 sm:p-10 sm:pb-16 lg:col-span-6 lg:p-14 xl:p-16">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05, ease: gbEase }}
              >
                <Badge
                  variant="lime"
                  className="w-fit px-3.5 py-1 text-[11px] font-bold shadow-[0_8px_20px_-6px_rgba(184,239,124,0.45)] sm:text-xs"
                >
                  <Leaf className="h-3.5 w-3.5" />
                  {activeSlide.eyebrow}
                </Badge>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.1, ease: gbEase }}
                className="mt-5 font-[var(--font-display)] text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-white sm:text-4xl lg:text-[52px]"
              >
                {activeSlide.heading}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16, ease: gbEase }}
                className="mt-4 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base"
              >
                {activeSlide.description}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22, ease: gbEase }}
                className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8"
              >
                <Link to={activeSlide.ctaTo}>
                  <Button
                    variant="lime"
                    size="lg"
                    className="rounded-full px-7"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {activeSlide.ctaLabel}
                  </Button>
                </Link>
                <span className="gb-glass-dark inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium text-white/95">
                  <Truck className="h-3.5 w-3.5 shrink-0 text-fresh-lime" />
                  {activeSlide.highlight}
                </span>
              </motion.div>

              {/* Micro KPI Strip */}
              <div className="mt-8 hidden grid-cols-3 gap-4 border-t border-white/12 pt-5 sm:grid">
                <div>
                  <p className="font-[var(--font-display)] text-xl font-extrabold text-fresh-lime">
                    <AnimatedCounter value={45} suffix=" min" />
                  </p>
                  <p className="text-[11px] font-medium text-white/65">Avg. Delivery</p>
                </div>
                <div>
                  <p className="font-[var(--font-display)] text-xl font-extrabold text-white">
                    <AnimatedCounter value={99} suffix="%" />
                  </p>
                  <p className="text-[11px] font-medium text-white/65">Freshness Check</p>
                </div>
                <div>
                  <p className="flex items-center gap-1 font-[var(--font-display)] text-xl font-extrabold text-white">
                    <ShieldCheck className="h-4 w-4 text-fresh-lime" />
                    Secure
                  </p>
                  <p className="text-[11px] font-medium text-white/65">Stripe &amp; COD</p>
                </div>
              </div>
            </div>

            {/* Right Layered Photography with 3D Frame & Floating Glass Badges */}
            <div className="relative hidden h-full lg:col-span-6 lg:flex lg:items-center lg:p-8 lg:pl-0">
              <div className="relative h-[460px] w-full overflow-hidden rounded-[var(--radius-xl)] shadow-[0_28px_64px_-18px_rgba(0,0,0,0.5)] ring-1 ring-white/20">
                <img
                  src={activeSlide.image}
                  alt={activeSlide.alt}
                  className="h-full w-full object-cover transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deep-green/55 via-transparent to-deep-green/10" />
              </div>

              {/* Floating Glass Badge 1 */}
              <div className="gb-glass gb-float-slow absolute left-[-1.25rem] top-14 z-20 flex items-center gap-3 rounded-2xl px-4 py-3 text-deep-green shadow-[var(--shadow-card)]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-deep-green text-fresh-lime shadow-sm">
                  <Sparkles className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-ink">
                    {activeSlide.floatLabel}
                  </p>
                  <p className="font-[var(--font-display)] text-sm font-extrabold text-deep-green">
                    {activeSlide.floatValue}
                  </p>
                </div>
              </div>

              {/* Floating Glass Badge 2 */}
              <div
                className="gb-glass-dark gb-float-slow absolute bottom-14 right-4 z-20 flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-white"
                style={{ animationDelay: '1.5s' }}
              >
                <div className="flex gap-0.5 text-fresh-lime">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-fresh-lime" />
                  ))}
                </div>
                <span className="text-xs font-semibold text-white/95">Daily Quality Checked</span>
              </div>
            </div>

            {/* Mobile/Tablet Image Strip */}
            <div className="relative h-60 w-full overflow-hidden lg:hidden sm:h-68">
              <div className="absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-[#0d402c] to-transparent" />
              <img
                src={activeSlide.image}
                alt={activeSlide.alt}
                className="h-full w-full object-cover"
              />
              <div className="gb-glass-dark absolute bottom-14 right-4 z-20 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white">
                <Sparkles className="h-3 w-3 text-fresh-lime" />
                {activeSlide.floatValue}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Controls */}
        <div className="absolute bottom-3.5 left-6 right-6 z-20 flex items-center justify-between gap-3 sm:bottom-5 sm:left-10 sm:right-10 lg:left-14 lg:right-14 xl:left-16">
          <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
            {SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Go to slide ${idx + 1}: ${slide.eyebrow}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'w-9 bg-fresh-lime shadow-[0_0_12px_rgba(184,239,124,0.65)]'
                      : 'w-2.5 bg-white/35 hover:bg-white/70'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2 pr-14 sm:pr-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous slide"
              className="gb-glass-dark flex h-9 w-9 items-center justify-center rounded-full text-white transition-all hover:scale-105 hover:bg-fresh-lime hover:text-deep-green cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next slide"
              className="gb-glass-dark flex h-9 w-9 items-center justify-center rounded-full text-white transition-all hover:scale-105 hover:bg-fresh-lime hover:text-deep-green cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
