import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { AnimatedCounter, Badge, Button, FadeInUp, ParallaxImage } from '@/components/ui';

const GUARANTEES = [
  'Hand-checked produce before every dispatch',
  'Chilled packing for dairy, greens, and fresh goods',
  'Transparent unit weights with no surprise substitutions',
  'Smart AI suggestions for weekly lists and meal prep',
];

export function FreshnessPromiseSection() {
  return (
    <section className="gb-container py-16 sm:py-22">
      <FadeInUp>
        <div className="gb-hero-surface relative overflow-hidden rounded-[var(--radius-xl)] text-white shadow-[var(--shadow-overlay)] ring-1 ring-white/10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-fresh-lime/15 blur-3xl"
          />

          <div className="grid items-center lg:grid-cols-12">
            {/* Scroll-linked Parallax Editorial Visual */}
            <div className="relative h-72 w-full sm:h-84 lg:col-span-6 lg:h-full lg:min-h-[480px]">
              <ParallaxImage
                src="https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=1200&q=85"
                alt="Freshly packed basket of green vegetables and pantry staples"
                className="h-full w-full"
                offset={28}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a3524]/75 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#0d402c]/85" />

              {/* Floating Glass Metric Card */}
              <div className="gb-glass gb-float-slow absolute bottom-5 left-5 z-20 flex items-center gap-4 rounded-2xl px-4 py-3 text-deep-green shadow-[var(--shadow-card)]">
                <div>
                  <p className="font-[var(--font-display)] text-xl font-extrabold text-deep-green">
                    <AnimatedCounter value={99} suffix="%" />
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-ink">
                    Quality Pass
                  </p>
                </div>
                <span className="h-8 w-px bg-border-strong/70" />
                <div>
                  <p className="font-[var(--font-display)] text-xl font-extrabold text-forest">
                    <AnimatedCounter value={45} suffix="m" />
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-ink">
                    Dispatch
                  </p>
                </div>
              </div>
            </div>

            {/* Editorial Copy */}
            <div className="relative z-10 p-7 sm:p-10 lg:col-span-6 lg:p-14">
              <Badge variant="lime" className="mb-4 px-3.5 py-1 shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Freshness Guarantee
              </Badge>
              <h2 className="font-[var(--font-display)] text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-4xl">
                Weekly picks packed like you chose them yourself.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
                Great meals start with fresh ingredients. Our partner stores inspect produce daily
                and pack delicate greens separately from heavy pantry items so everything arrives
                crisp.
              </p>

              <ul className="mt-6 space-y-3">
                {GUARANTEES.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-white/92">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-fresh-lime/20 text-fresh-lime ring-1 ring-fresh-lime/30">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/shop">
                  <Button
                    variant="lime"
                    size="lg"
                    className="rounded-full px-8"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Build Weekly Basket
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </FadeInUp>
    </section>
  );
}
