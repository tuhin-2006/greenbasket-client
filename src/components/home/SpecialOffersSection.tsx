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
    <section className="gb-botanical-band relative overflow-hidden py-18 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-fresh-lime/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 bottom-6 h-64 w-64 rounded-full bg-forest/10 blur-3xl"
      />

      <div className="gb-container relative z-10">
        <FadeInUp className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge
              variant="lime"
              className="mb-3 px-3.5 py-1 shadow-[0_6px_18px_-6px_rgba(10,53,36,0.2)]"
            >
              <Percent className="h-3.5 w-3.5" />
              Limited-Time Savings
            </Badge>
            <h2 className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
              Special offers
            </h2>
            <p className="mt-2 max-w-lg text-sm text-muted-ink sm:text-base">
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

        <div className="mt-9">
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
            <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
