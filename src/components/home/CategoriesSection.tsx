import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { FadeInUp, StaggerContainer, StaggerItem, TiltCard } from '@/components/ui';

const CATEGORIES = [
  {
    name: 'Fresh Produce',
    subtitle: 'Greens & organic veggies',
    image:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Seasonal Fruits',
    subtitle: 'Sweet & orchard-picked',
    image:
      'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Dairy & Eggs',
    subtitle: 'Milk, yogurt & farm eggs',
    image:
      'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Bakery',
    subtitle: 'Sourdough & fresh loaves',
    image:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Pantry Staples',
    subtitle: 'Grains, oils & spices',
    image:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Beverages',
    subtitle: 'Cold-pressed & teas',
    image:
      'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=600&q=80',
  },
];

export function CategoriesSection() {
  return (
    <section className="gb-container py-16 sm:py-22">
      <FadeInUp className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-forest ring-1 ring-forest-100">
            Browse by Aisle
          </span>
          <h2 className="mt-3 font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
            Shop fresh categories
          </h2>
        </div>
        <Link
          to="/shop"
          className="group inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-forest shadow-[var(--shadow-soft)] ring-1 ring-border-subtle transition-all hover:bg-forest hover:text-white hover:ring-forest"
        >
          View all aisles
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </FadeInUp>

      <StaggerContainer className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {CATEGORIES.map((cat) => (
          <StaggerItem key={cat.name}>
            <TiltCard maxTilt={6}>
              <Link
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-[1.4rem] bg-white p-2 shadow-[var(--shadow-card)] ring-1 ring-border-subtle/60 transition-all duration-300 hover:ring-forest-200 hover:shadow-[var(--shadow-hover)]"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-[1.05rem] bg-cream-dark">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep-green/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="absolute bottom-2 right-2 flex h-7 w-7 translate-y-2 items-center justify-center rounded-full bg-fresh-lime text-deep-green opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="px-2 pb-2.5 pt-3 text-center">
                  <h3 className="font-[var(--font-display)] text-sm font-bold text-ink transition-colors group-hover:text-forest">
                    {cat.name}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-muted-ink">{cat.subtitle}</p>
                </div>
              </Link>
            </TiltCard>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
