import { CreditCard, Search, ShoppingBasket, Truck } from 'lucide-react';
import { FadeInUp, StaggerContainer, StaggerItem } from '@/components/ui';

const STEPS = [
  {
    number: '01',
    icon: <Search className="h-5 w-5" />,
    title: 'Browse local stores',
    description: 'Search by product name, category, or store to find fresh groceries in stock.',
  },
  {
    number: '02',
    icon: <ShoppingBasket className="h-5 w-5" />,
    title: 'Build your basket',
    description: 'Pick exact units and quantities, then adjust your cart anytime before checkout.',
  },
  {
    number: '03',
    icon: <CreditCard className="h-5 w-5" />,
    title: 'Checkout securely',
    description: 'Enter your delivery details and pay with Stripe or Cash on Delivery.',
  },
  {
    number: '04',
    icon: <Truck className="h-5 w-5" />,
    title: 'Track to your door',
    description: 'Follow live order statuses from preparation to doorstep delivery.',
  },
];

export function HowItWorksSection() {
  return (
    <section className="relative overflow-hidden bg-white py-18 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border-strong/60 to-transparent"
      />
      <div className="gb-container relative z-10">
        <FadeInUp className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-forest ring-1 ring-forest-100">
              Simple Process
            </span>
            <h2 className="mt-3 font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
              How GreenBasket works
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted-ink">
            Four calm, straightforward steps from browsing to unpacking fresh groceries at home.
          </p>
        </FadeInUp>

        <div className="relative mt-12">
          {/* Connecting timeline gradient bar on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12%] right-[12%] top-11 hidden h-[2px] bg-gradient-to-r from-forest-100 via-fresh-lime to-forest-100 lg:block"
          />

          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <StaggerItem key={step.number}>
                <div className="group relative flex h-full flex-col rounded-[1.35rem] bg-gradient-to-b from-warm-cream to-white p-6 shadow-[var(--shadow-soft)] ring-1 ring-border-subtle/70 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[var(--shadow-card)] hover:ring-forest-200">
                  <div className="flex items-center justify-between">
                    <span className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-forest/25 transition-colors group-hover:text-forest/55">
                      {step.number}
                    </span>
                    <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-deep-green to-forest text-fresh-lime shadow-[0_10px_22px_-8px_rgba(10,53,36,0.45)] transition-transform duration-300 group-hover:scale-105">
                      {step.icon}
                    </span>
                  </div>
                  <h3 className="mt-6 font-[var(--font-display)] text-lg font-bold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-ink">{step.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </div>
    </section>
  );
}
