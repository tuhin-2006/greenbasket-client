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
    <section className="bg-white py-16 sm:py-20">
      <div className="gb-container">
        <FadeInUp className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest">
              Simple Process
            </p>
            <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              How GreenBasket works
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted-ink">
            Four calm, straightforward steps from browsing to unpacking fresh groceries at home.
          </p>
        </FadeInUp>

        <StaggerContainer className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <StaggerItem key={step.number}>
              <div className="relative flex h-full flex-col rounded-[var(--radius-lg)] border border-border-subtle bg-warm-cream/70 p-6">
                <div className="flex items-center justify-between">
                  <span className="font-[var(--font-display)] text-3xl font-extrabold text-forest/25">
                    {step.number}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-deep-green text-fresh-lime">
                    {step.icon}
                  </span>
                </div>
                <h3 className="mt-5 font-[var(--font-display)] text-lg font-bold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-ink">
                  {step.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
