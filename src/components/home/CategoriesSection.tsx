import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { FadeInUp, StaggerContainer, StaggerItem } from '@/components/ui';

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
    <section className="gb-container py-16 sm:py-20">
      <FadeInUp className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest">
            Browse by Aisle
          </p>
          <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Shop fresh categories
          </h2>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1 text-sm font-semibold text-forest transition-colors hover:text-deep-green"
        >
          View all aisles
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </FadeInUp>

      <StaggerContainer className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {CATEGORIES.map((cat) => (
          <StaggerItem key={cat.name}>
            <Link
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border-subtle bg-white shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-1 hover:border-forest-200 hover:shadow-[var(--shadow-hover)]"
            >
              <div className="aspect-square w-full overflow-hidden bg-cream-dark">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-3.5 text-center">
                <h3 className="font-[var(--font-display)] text-sm font-bold text-ink transition-colors group-hover:text-forest">
                  {cat.name}
                </h3>
                <p className="mt-0.5 text-[11px] text-muted-ink">{cat.subtitle}</p>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
