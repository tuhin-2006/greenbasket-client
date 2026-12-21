import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Leaf, ShieldCheck, Truck } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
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

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <section
      className="gb-container pt-4 sm:pt-6"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured grocery promotions"
    >
      <div className="relative overflow-hidden rounded-[var(--radius-xl)] bg-deep-green shadow-[var(--shadow-card)]">
        {/* Background Slides */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0.3, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.6, ease: gbEase }}
            className="grid min-h-[460px] items-center gap-8 lg:min-h-[520px] lg:grid-cols-12"
          >
            {/* Left Copy */}
            <div className="relative z-10 flex flex-col justify-center p-5 pb-12 sm:p-10 sm:pb-14 lg:col-span-6 lg:p-14">
              <Badge variant="lime" className="w-fit text-[11px] sm:text-xs">
                <Leaf className="h-3.5 w-3.5" />
                {activeSlide.eyebrow}
              </Badge>

              <h1 className="mt-4 font-[var(--font-display)] text-2xl font-extrabold leading-[1.12] tracking-tight text-white sm:mt-5 sm:text-4xl lg:text-5xl">
                {activeSlide.heading}
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/80 sm:mt-4 sm:text-base">
                {activeSlide.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
                <Link to={activeSlide.ctaTo}>
                  <Button
                    variant="lime"
                    size="md"
                    className="sm:h-12 sm:px-7 sm:text-[15px]"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {activeSlide.ctaLabel}
                  </Button>
                </Link>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-[11px] font-medium text-white/90 sm:px-4 sm:py-2.5 sm:text-xs">
                  <Truck className="h-3.5 w-3.5 shrink-0 text-fresh-lime" />
                  {activeSlide.highlight}
                </span>
              </div>

              <div className="mt-8 hidden items-center gap-6 border-t border-white/10 pt-5 text-xs text-white/70 sm:flex">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-fresh-lime" />
                  Secure Checkout
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Leaf className="h-4 w-4 text-fresh-lime" />
                  Quality Checked Daily
                </span>
              </div>
            </div>

            {/* Right Image */}
            <div className="relative hidden h-full lg:col-span-6 lg:block">
              <div className="absolute inset-0 bg-gradient-to-r from-deep-green via-deep-green/35 to-transparent z-10" />
              <img
                src={activeSlide.image}
                alt={activeSlide.alt}
                className="h-full min-h-[520px] w-full object-cover"
              />
            </div>

            {/* Mobile/Tablet Image Strip */}
            <div className="relative h-56 w-full overflow-hidden lg:hidden sm:h-64">
              <div className="absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-deep-green to-transparent" />
              <img
                src={activeSlide.image}
                alt={activeSlide.alt}
                className="h-full w-full object-cover"
              />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Controls (grouped left on mobile/tablet so Ask AI FAB never overlaps) */}
        <div className="absolute bottom-3 left-5 right-5 z-20 flex items-center justify-between gap-3 sm:bottom-5 sm:left-10 sm:right-10 lg:left-14 lg:right-14">
          <div className="flex items-center gap-3">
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
                        ? 'w-7 bg-fresh-lime sm:w-8'
                        : 'w-2 bg-white/40 hover:bg-white/70 sm:w-2.5'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 pr-14 sm:pr-0 lg:pr-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-deep-green/70 text-white backdrop-blur-sm transition-colors hover:border-fresh-lime hover:bg-fresh-lime hover:text-deep-green cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-deep-green/70 text-white backdrop-blur-sm transition-colors hover:border-fresh-lime hover:bg-fresh-lime hover:text-deep-green cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Subtle ambient glow */}
        <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-forest/50 blur-3xl" />
      </div>
    </section>
  );
}
