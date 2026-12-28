import { Quote, Star } from 'lucide-react';
import { Badge, Card, FadeInUp, StaggerContainer, StaggerItem } from '@/components/ui';

const ILLUSTRATIVE_TESTIMONIALS = [
  {
    name: 'Nadia R.',
    role: 'Home Cook · Example Review',
    quote:
      'Having multiple local stores in one place makes weekly grocery planning much faster and easier to compare.',
  },
  {
    name: 'Tariq H.',
    role: 'Busy Parent · Example Review',
    quote:
      'Clear discount badges, honest unit weights, and straightforward order tracking keep our household stocked.',
  },
  {
    name: 'Sadia I.',
    role: 'Store Partner · Example Review',
    quote:
      'Managing inventory and updating delivery statuses from one dashboard saves hours every week.',
  },
];

export function TestimonialsSection() {
  return (
    <section className="gb-container pb-20 pt-8 sm:pb-24">
      <FadeInUp className="flex flex-col items-center text-center">
        <Badge variant="outline" className="mb-3">
          Illustrative Preview — Sample Feedback
        </Badge>
        <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Designed for happy kitchens
        </h2>
        <p className="mt-2 max-w-lg text-sm text-muted-ink">
          Placeholder stories illustrating the customer experience. Verified reviews from real
          orders will appear here after launch.
        </p>
      </FadeInUp>

      <StaggerContainer className="mt-10 grid gap-5 md:grid-cols-3">
        {ILLUSTRATIVE_TESTIMONIALS.map((item) => (
          <StaggerItem key={item.name}>
            <Card className="flex h-full flex-col justify-between p-6">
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
                  <Quote className="h-5 w-5 text-forest/20" />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink">&ldquo;{item.quote}&rdquo;</p>
              </div>
              <div className="mt-6 border-t border-border-subtle pt-4">
                <p className="font-[var(--font-display)] text-sm font-bold text-deep-green">
                  {item.name}
                </p>
                <p className="text-xs text-muted-ink">{item.role}</p>
              </div>
            </Card>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
