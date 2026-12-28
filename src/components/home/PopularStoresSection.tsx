import { Link } from 'react-router-dom';
import { ArrowUpRight, BadgeCheck, MapPin, RefreshCw, Store } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FadeInUp,
  Skeleton,
  StaggerContainer,
  StaggerItem,
  TiltCard,
} from '@/components/ui';
import { usePopularStores } from '@/hooks/useCatalog';
import { getApiErrorMessage } from '@/services/api';

export function PopularStoresSection() {
  const { data: stores, isLoading, isError, error, refetch, isFetching } = usePopularStores();

  return (
    <section className="gb-container py-18 sm:py-24">
      <FadeInUp className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-forest ring-1 ring-forest-100">
            Trusted Local Partners
          </span>
          <h2 className="mt-3 font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
            Popular grocery stores
          </h2>
        </div>
        <Link
          to="/shop"
          className="group inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-forest shadow-[var(--shadow-soft)] ring-1 ring-border-subtle transition-all hover:bg-forest hover:text-white hover:ring-forest"
        >
          Explore all stores
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </FadeInUp>

      <div className="mt-9">
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stores.map((store) => (
              <StaggerItem key={store._id}>
                <TiltCard maxTilt={5}>
                  <Link
                    to={`/shop?store=${encodeURIComponent(store.name)}`}
                    className="group block h-full"
                  >
                    <Card
                      interactive
                      className="flex h-full flex-col bg-gradient-to-b from-white to-warm-cream/45 p-6 shadow-[var(--shadow-card)] ring-1 ring-border-subtle/60"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-forest to-deep-green text-fresh-lime shadow-[0_10px_20px_-8px_rgba(10,53,36,0.45)] transition-transform duration-300 group-hover:scale-105">
                          {store.image ? (
                            <img
                              src={store.image}
                              alt={store.name}
                              className="h-full w-full rounded-2xl object-cover"
                            />
                          ) : (
                            <Store className="h-6 w-6" />
                          )}
                        </div>
                        {typeof store.productCount === 'number' && (
                          <Badge variant="soft" className="shadow-xs">
                            {store.productCount} items
                          </Badge>
                        )}
                      </div>

                      <h3 className="mt-5 flex items-center gap-1.5 font-[var(--font-display)] text-lg font-bold text-ink transition-colors group-hover:text-deep-green">
                        <span className="truncate">{store.name}</span>
                        <BadgeCheck className="h-4 w-4 shrink-0 text-forest" />
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-ink">
                        {store.description || 'Quality everyday groceries and fresh produce.'}
                      </p>

                      {store.address && (
                        <p className="mt-auto flex items-center gap-1.5 border-t border-border-subtle/70 pt-4 text-xs text-muted-ink">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-forest" />
                          <span className="truncate">{store.address}</span>
                        </p>
                      )}
                    </Card>
                  </Link>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </section>
  );
}
