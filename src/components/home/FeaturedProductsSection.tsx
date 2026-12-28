import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw, ShoppingBag } from 'lucide-react';
import { ProductCard } from '@/components/products/ProductCard';
import {
  Button,
  EmptyState,
  FadeInUp,
  ProductCardSkeleton,
  StaggerContainer,
  StaggerItem,
} from '@/components/ui';
import { useFeaturedProducts } from '@/hooks/useCatalog';
import { getApiErrorMessage } from '@/services/api';

export function FeaturedProductsSection() {
  const { data: products, isLoading, isError, error, refetch, isFetching } = useFeaturedProducts();

  return (
    <section className="relative py-16 sm:py-22">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border-strong/70 to-transparent"
      />
      <div className="gb-container">
        <FadeInUp className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-lime-soft px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-deep-green ring-1 ring-forest-200/60">
              Picked For Today
            </span>
            <h2 className="mt-3 font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
              Featured products
            </h2>
          </div>
          <Link to="/shop">
            <Button
              variant="outline"
              size="pill"
              className="h-10 px-5"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Explore All
            </Button>
          </Link>
        </FadeInUp>

        <div className="mt-9">
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="Live catalog is not connected yet"
              description={getApiErrorMessage(error)}
              action={
                <Button
                  variant="outline"
                  size="sm"
                  isLoading={isFetching}
                  leftIcon={<RefreshCw className="h-4 w-4" />}
                  onClick={() => refetch()}
                >
                  Retry Connection
                </Button>
              }
            />
          ) : !products || products.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" />}
              title="No featured products yet"
              description="Once store managers add featured groceries to MongoDB, they will appear dynamically here."
              action={
                <Link to="/shop">
                  <Button size="sm">Browse Shop</Button>
                </Link>
              }
            />
          ) : (
            <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <StaggerItem key={product._id}>
                  <ProductCard product={product} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </div>
    </section>
  );
}
