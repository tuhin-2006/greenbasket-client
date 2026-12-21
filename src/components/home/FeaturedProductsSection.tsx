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
    <section className="gb-container py-16 sm:py-20">
      <FadeInUp className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest">
            Picked For Today
          </p>
          <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Featured products
          </h2>
        </div>
        <Link to="/shop">
          <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
            Explore All
          </Button>
        </Link>
      </FadeInUp>

      <div className="mt-8">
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
          <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <StaggerItem key={product._id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </section>
  );
}
