import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui';

export default function NotFoundPage() {
  return (
    <div className="gb-container flex min-h-[70vh] items-center justify-center py-16">
      <div className="gb-glass max-w-md rounded-[var(--radius-xl)] p-9 text-center shadow-[var(--shadow-card)]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-forest to-deep-green text-fresh-lime shadow-[0_12px_24px_-8px_rgba(10,53,36,0.45)]">
          <Compass className="h-8 w-8" />
        </div>
        <p className="mt-6 bg-gradient-to-r from-deep-green to-forest bg-clip-text font-[var(--font-display)] text-7xl font-extrabold text-transparent">
          404
        </p>
        <h1 className="mt-3 font-[var(--font-display)] text-2xl font-bold text-ink">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-ink">
          The aisle you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you
          back to fresh groceries.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to="/">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Home
            </Button>
          </Link>
          <Link to="/shop">
            <Button leftIcon={<ShoppingBag className="h-4 w-4" />}>Browse Shop</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
