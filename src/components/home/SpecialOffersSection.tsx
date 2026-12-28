import { Link } from 'react-router-dom';
import { ArrowRight, Percent, RefreshCw } from 'lucide-react';
import { ProductCard } from '@/components/products/ProductCard';
import {
  Badge,
  Button,
  EmptyState,
  FadeInUp,
  ProductCardSkeleton,
  StaggerContainer,
  StaggerItem,
} from '@/components/ui';
import { useSpecialOffers } from '@/hooks/useCatalog';
import { getApiErrorMessage } from '@/services/api';

export function SpecialOffersSection() {
  const { data: offers, isLoading, isError, error, refetch, isFetching } = useSpecialOffers();

  return (
    <section className="bg-forest-50/70 py-16 sm:py-20">
      <div className="gb-container">
        <FadeInUp className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="lime" className="mb-3">
              <Percent className="h-3.5 w-3.5" />
              Limited-Time Savings
            </Badge>
            <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-deep-green sm:text-3xl">
              Special offers
            </h2>
            <p className="mt-1.5 max-w-lg text-sm text-muted-ink">
              Fresh markdowns updated directly from partner grocery stores. Original and discounted
              prices shown transparently.
            </p>
          </div>
          <Link to="/shop?hasDiscount=true">
            <Button size="pill" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Shop Offers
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
              icon={<Percent className="h-6 w-6" />}
              title="Special offers will load when the API is online"
              description={getApiErrorMessage(error)}
              action={
                <Button
                  variant="outline"
                  size="sm"
                  isLoading={isFetching}
                  leftIcon={<RefreshCw className="h-4 w-4" />}
                  onClick={() => refetch()}
                >
                  Try Again
                </Button>
              }
            />
          ) : !offers || offers.length === 0 ? (
            <EmptyState
              icon={<Percent className="h-6 w-6" />}
              title="No active discounts right now"
              description="Check back soon for fresh weekly savings and seasonal bundle offers from our local stores."
              action={
                <Link to="/shop">
                  <Button size="sm">Shop All Products</Button>
                </Link>
              }
            />
          ) : (
            <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {offers.map((product) => (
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
