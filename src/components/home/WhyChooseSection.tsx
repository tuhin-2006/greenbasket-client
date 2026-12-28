import { Leaf, ShieldCheck, Tag, Truck } from 'lucide-react';
import { Card, FadeInUp, StaggerContainer, StaggerItem, TiltCard } from '@/components/ui';

const BENEFITS = [
  {
    index: '01',
    icon: <Leaf className="h-6 w-6" />,
    title: 'Fresh & Quality Products',
    description:
      'Every order is hand-selected from trusted neighborhood stores for peak freshness, ripeness, and shelf life.',
  },
  {
    index: '02',
    icon: <Tag className="h-6 w-6" />,
    title: 'Affordable Prices',
    description:
      'Transparent regular and discounted pricing across multiple grocers so your weekly basket stays on budget.',
  },
  {
    index: '03',
    icon: <Truck className="h-6 w-6" />,
    title: 'Fast Home Delivery',
    description:
      'Prompt doorstep delivery with clear order progress updates from store confirmation to arrival.',
  },
  {
    index: '04',
    icon: <ShieldCheck className="h-6 w-6" />,
    title: 'Secure Payments',
    description:
      'Checkout confidently with encrypted online card payments or convenient Cash on Delivery.',
  },
];

export function WhyChooseSection() {
  return (
    <section className="gb-container py-18 sm:py-24">
      <FadeInUp className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-forest ring-1 ring-forest-100">
          The GreenBasket Standard
        </span>
        <h2 className="mt-3 font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
          Why choose GreenBasket?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-ink sm:text-base">
          Designed around real household shopping — combining fresh local supply, clear pricing, and
          dependable delivery.
        </p>
      </FadeInUp>

      <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((benefit) => (
          <StaggerItem key={benefit.title}>
            <TiltCard maxTilt={5}>
              <Card className="group relative flex h-full flex-col overflow-hidden bg-gradient-to-b from-white to-warm-cream/60 p-7 shadow-[var(--shadow-card)] ring-1 ring-border-subtle/60 transition-all duration-300 hover:ring-forest-200 hover:shadow-[var(--shadow-hover)]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-1 top-3 font-[var(--font-display)] text-6xl font-extrabold leading-none text-forest/[0.06] transition-colors group-hover:text-forest/[0.1]"
                >
                  {benefit.index}
                </span>
                <div className="relative z-10 flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-forest to-deep-green text-fresh-lime shadow-[0_10px_22px_-8px_rgba(10,53,36,0.45)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
                  {benefit.icon}
                </div>
                <h3 className="relative z-10 mt-6 font-[var(--font-display)] text-lg font-bold text-ink">
                  {benefit.title}
                </h3>
                <p className="relative z-10 mt-2.5 text-sm leading-relaxed text-muted-ink">
                  {benefit.description}
                </p>
                <div className="mt-auto pt-5">
                  <div className="h-1 w-10 rounded-full bg-gradient-to-r from-forest to-fresh-lime transition-all duration-300 group-hover:w-20" />
                </div>
              </Card>
            </TiltCard>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
