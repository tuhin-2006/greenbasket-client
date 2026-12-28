import { Quote, Star } from 'lucide-react';
import { Badge, Card, FadeInUp, StaggerContainer, StaggerItem, TiltCard } from '@/components/ui';

const ILLUSTRATIVE_TESTIMONIALS = [
  {
    name: 'Nadia R.',
    initial: 'N',
    role: 'Home Cook · Example Review',
    quote:
      'Having multiple local stores in one place makes weekly grocery planning much faster and easier to compare.',
  },
  {
    name: 'Tariq H.',
    initial: 'T',
    role: 'Busy Parent · Example Review',
    quote:
      'Clear discount badges, honest unit weights, and straightforward order tracking keep our household stocked.',
  },
  {
    name: 'Sadia I.',
    initial: 'S',
    role: 'Store Partner · Example Review',
    quote:
      'Managing inventory and updating delivery statuses from one dashboard saves hours every week.',
  },
];

export function TestimonialsSection() {
  return (
    <section className="gb-container pb-22 pt-10 sm:pb-28">
      <FadeInUp className="flex flex-col items-center text-center">
        <Badge variant="outline" className="mb-3 bg-white/80 shadow-xs">
          Illustrative Preview — Sample Feedback
        </Badge>
        <h2 className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
          Designed for happy kitchens
        </h2>
        <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-muted-ink sm:text-base">
          Placeholder stories illustrating the customer experience. Verified reviews from real
          orders will appear here after launch.
        </p>
      </FadeInUp>

      <StaggerContainer className="mt-11 grid gap-6 md:grid-cols-3">
        {ILLUSTRATIVE_TESTIMONIALS.map((item) => (
          <StaggerItem key={item.name}>
            <TiltCard maxTilt={4}>
              <Card className="group relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-b from-white to-warm-cream/60 p-7 shadow-[var(--shadow-card)] ring-1 ring-border-subtle/60">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-forest via-fresh-lime to-forest opacity-75 transition-opacity group-hover:opacity-100"
                />
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className="flex gap-0.5 text-forest"
                      aria-label="Illustrative 5-star preview"
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-fresh-lime text-forest" />
                      ))}
                    </div>
                    <Quote className="h-6 w-6 text-forest/15 transition-colors group-hover:text-forest/30" />
                  </div>
                  <p className="mt-5 text-[15px] leading-relaxed text-ink/90">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-3 border-t border-border-subtle/70 pt-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-forest to-deep-green font-[var(--font-display)] text-sm font-extrabold text-fresh-lime shadow-sm">
                    {item.initial}
                  </span>
                  <div>
                    <p className="font-[var(--font-display)] text-sm font-bold text-deep-green">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-ink">{item.role}</p>
                  </div>
                </div>
              </Card>
            </TiltCard>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
