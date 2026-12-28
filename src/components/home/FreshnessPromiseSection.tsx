import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { Badge, Button, FadeInUp } from '@/components/ui';

const GUARANTEES = [
  'Hand-checked produce before every dispatch',
  'Chilled packing for dairy, greens, and fresh goods',
  'Transparent unit weights with no surprise substitutions',
  'Smart AI suggestions for weekly lists and meal prep',
];

export function FreshnessPromiseSection() {
  return (
    <section className="gb-container py-16 sm:py-20">
      <FadeInUp>
        <div className="overflow-hidden rounded-[var(--radius-xl)] bg-deep-green text-white shadow-[var(--shadow-card)]">
          <div className="grid items-center lg:grid-cols-12">
            {/* Editorial Visual */}
            <div className="relative h-72 w-full overflow-hidden sm:h-80 lg:col-span-6 lg:h-full lg:min-h-[440px]">
              <img
                src="https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=1200&q=85"
                alt="Freshly packed basket of green vegetables and pantry staples"
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-deep-green/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-deep-green/75" />
            </div>

            {/* Editorial Copy */}
            <div className="p-7 sm:p-10 lg:col-span-6 lg:p-14">
              <Badge variant="lime" className="mb-4">
                <Sparkles className="h-3.5 w-3.5" />
                Freshness Guarantee
              </Badge>
              <h2 className="font-[var(--font-display)] text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                Weekly picks packed like you chose them yourself.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/78 sm:text-base">
                Great meals start with fresh ingredients. Our partner stores inspect produce daily
                and pack delicate greens separately from heavy pantry items so everything arrives
                crisp.
              </p>

              <ul className="mt-6 space-y-2.5">
                {GUARANTEES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-white/90">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-fresh-lime" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/shop">
                  <Button variant="lime" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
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
