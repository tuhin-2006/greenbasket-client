import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, RefreshCw, Store } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FadeInUp,
  HoverLift,
  Skeleton,
  StaggerContainer,
  StaggerItem,
} from '@/components/ui';
import { usePopularStores } from '@/hooks/useCatalog';
import { getApiErrorMessage } from '@/services/api';

export function PopularStoresSection() {
  const { data: stores, isLoading, isError, error, refetch, isFetching } = usePopularStores();

  return (
    <section className="gb-container py-16 sm:py-20">
      <FadeInUp className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest">
            Trusted Local Partners
          </p>
          <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Popular grocery stores
          </h2>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1 text-sm font-semibold text-forest transition-colors hover:text-deep-green"
        >
          Explore all stores
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </FadeInUp>

      <div className="mt-8">
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-[var(--radius-lg)] border border-border-subtle bg-white p-5"
              >
                <Skeleton className="h-12 w-12 rounded-xl" />
                <Skeleton className="mt-4 h-5 w-2/3" />
                <Skeleton className="mt-2 h-3.5 w-full" />
                <Skeleton className="mt-4 h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            icon={<Store className="h-6 w-6" />}
            title="Partner stores load dynamically from the backend"
            description={getApiErrorMessage(error)}
            action={
              <Button
                variant="outline"
                size="sm"
                isLoading={isFetching}
                leftIcon={<RefreshCw className="h-4 w-4" />}
                onClick={() => refetch()}
              >
                Retry Stores
              </Button>
            }
          />
        ) : !stores || stores.length === 0 ? (
          <EmptyState
            icon={<Store className="h-6 w-6" />}
            title="No partner stores published yet"
            description="Store Manager accounts and their verified grocery storefronts will appear here once added."
          />
        ) : (
          <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stores.map((store) => (
              <StaggerItem key={store._id}>
                <HoverLift className="h-full">
                  <Link
                    to={`/shop?store=${encodeURIComponent(store.name)}`}
                    className="block h-full"
                  >
                    <Card interactive className="flex h-full flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest">
                          {store.image ? (
                            <img
                              src={store.image}
                              alt={store.name}
                              className="h-full w-full rounded-xl object-cover"
                            />
                          ) : (
                            <Store className="h-6 w-6" />
                          )}
                        </div>
                        {typeof store.productCount === 'number' && (
                          <Badge variant="soft">{store.productCount} items</Badge>
                        )}
                      </div>

                      <h3 className="mt-4 font-[var(--font-display)] text-lg font-bold text-ink">
                        {store.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-ink">
                        {store.description || 'Quality everyday groceries and fresh produce.'}
                      </p>

                      {store.address && (
                        <p className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-muted-ink">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-forest" />
                          <span className="truncate">{store.address}</span>
                        </p>
                      )}
                    </Card>
                  </Link>
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </section>
  );
}
