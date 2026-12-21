import { Leaf, ShieldCheck, Tag, Truck } from 'lucide-react';
import { Card, FadeInUp, StaggerContainer, StaggerItem } from '@/components/ui';

const BENEFITS = [
  {
    icon: <Leaf className="h-6 w-6" />,
    title: 'Fresh & Quality Products',
    description:
      'Every order is hand-selected from trusted neighborhood stores for peak freshness, ripeness, and shelf life.',
  },
  {
    icon: <Tag className="h-6 w-6" />,
    title: 'Affordable Prices',
    description:
      'Transparent regular and discounted pricing across multiple grocers so your weekly basket stays on budget.',
  },
  {
    icon: <Truck className="h-6 w-6" />,
    title: 'Fast Home Delivery',
    description:
      'Prompt doorstep delivery with clear order progress updates from store confirmation to arrival.',
  },
  {
    icon: <ShieldCheck className="h-6 w-6" />,
    title: 'Secure Payments',
    description:
      'Checkout confidently with encrypted online card payments or convenient Cash on Delivery.',
  },
];

export function WhyChooseSection() {
  return (
    <section className="gb-container py-16 sm:py-20">
      <FadeInUp className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest">
          The GreenBasket Standard
        </p>
        <h2 className="mt-2 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Why choose GreenBasket?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-ink sm:text-base">
          Designed around real household shopping — combining fresh local supply, clear pricing, and dependable delivery.
        </p>
      </FadeInUp>

      <StaggerContainer className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((benefit) => (
          <StaggerItem key={benefit.title}>
            <Card className="flex h-full flex-col p-6 transition-all duration-200 hover:-translate-y-1 hover:border-forest-200 hover:shadow-[var(--shadow-card)]">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest">
                {benefit.icon}
              </div>
              <h3 className="mt-5 font-[var(--font-display)] text-lg font-bold text-ink">
                {benefit.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-ink">
                {benefit.description}
              </p>
            </Card>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
