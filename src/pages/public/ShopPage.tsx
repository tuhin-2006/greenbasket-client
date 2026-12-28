import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Filter,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ProductCard } from '@/components/products/ProductCard';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Pagination,
  ProductCardSkeleton,
  Select,
} from '@/components/ui';
import { GROCERY_CATEGORIES, SORT_OPTIONS } from '@/constants/catalog';
import { useCategories, usePopularStores, useShopProducts } from '@/hooks/useCatalog';
import { getApiErrorMessage } from '@/services/api';
import type { ProductQueryParams } from '@/types';

const PAGE_SIZE = 12;

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const searchDebounceRef = useRef<number | null>(null);

  // Read filters from URL query params
  const urlSearch = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const store = searchParams.get('store') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const hasDiscount = searchParams.get('hasDiscount') === 'true';
  const inStock = searchParams.get('inStock') === 'true';
  const sort = (searchParams.get('sort') || 'relevance') as NonNullable<ProductQueryParams['sort']>;
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  // Local input states for smooth typing before URL update
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [minPriceInput, setMinPriceInput] = useState(minPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    setMinPriceInput(minPrice);
    setMaxPriceInput(maxPrice);
  }, [minPrice, maxPrice]);

  const updateParams = (updates: Record<string, string | null>, resetPage = true) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(updates).forEach(([key, value]) => {
          if (!value) {
            next.delete(key);
          } else {
            next.set(key, value);
          }
        });
        if (resetPage) next.delete('page');
        return next;
      },
      { replace: true },
    );
  };

  // Debounce product name search -> URL param (functional updater avoids stale overwrites)
  useEffect(() => {
    if (searchDebounceRef.current) {
      window.clearTimeout(searchDebounceRef.current);
    }
    searchDebounceRef.current = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      setSearchParams(
        (prev) => {
          const current = prev.get('search') || '';
          if (trimmed === current) return prev;
          const next = new URLSearchParams(prev);
          if (!trimmed) {
            next.delete('search');
          } else {
            next.set('search', trimmed);
          }
          next.delete('page');
          return next;
        },
        { replace: true },
      );
    }, 350);
    return () => {
      if (searchDebounceRef.current) {
        window.clearTimeout(searchDebounceRef.current);
      }
    };
  }, [searchInput, setSearchParams]);

  const { data: stores } = usePopularStores();
  const { data: dynamicCategories } = useCategories();
  const { data, isLoading, isError, error, refetch, isFetching } = useShopProducts({
    search: urlSearch,
    category,
    store,
    minPrice,
    maxPrice,
    hasDiscount,
    inStock,
    sort,
    page,
    limit: PAGE_SIZE,
  });

  const products = data?.products || [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const activeFilterCount = [
    urlSearch,
    category,
    store,
    minPrice,
    maxPrice,
    hasDiscount ? '1' : '',
    inStock ? '1' : '',
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    if (searchDebounceRef.current) {
      window.clearTimeout(searchDebounceRef.current);
      searchDebounceRef.current = null;
    }
    setSearchInput('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setSearchParams({}, { replace: true });
  };

  const applyPriceRange = () => {
    updateParams({
      minPrice: minPriceInput.trim() || null,
      maxPrice: maxPriceInput.trim() || null,
    });
  };

  const storeOptions = [
    { label: 'All Stores', value: '' },
    ...(stores || []).map((s) => ({ label: s.name, value: s.name })),
  ];

  const categoryNames = dynamicCategories?.length
    ? dynamicCategories.map((c) => c.name)
    : [...GROCERY_CATEGORIES];

  const categoryOptions = [
    { label: 'All Categories', value: '' },
    ...categoryNames.map((c) => ({ label: c, value: c })),
  ];

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-[var(--font-display)] text-sm font-bold text-deep-green">
          <Filter className="h-4 w-4 text-forest" />
          Filters
          {activeFilterCount > 0 && (
            <Badge variant="lime" className="px-2 py-0 text-[11px]">
              {activeFilterCount}
            </Badge>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      {/* Category */}
      <Select
        label="Category"
        value={category}
        onChange={(e) => updateParams({ category: e.target.value || null })}
        options={categoryOptions}
      />

      {/* Store */}
      <Select
        label="Store"
        value={store}
        onChange={(e) => updateParams({ store: e.target.value || null })}
        options={storeOptions}
      />

      {/* Price Range */}
      <div className="space-y-2.5">
        <p className="text-sm font-medium text-ink">Price Range ($)</p>
        <div className="grid grid-cols-2 gap-2.5">
          <Input
            type="number"
            min="0"
            placeholder="Min"
            value={minPriceInput}
            onChange={(e) => setMinPriceInput(e.target.value)}
            aria-label="Minimum price"
          />
          <Input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPriceInput}
            onChange={(e) => setMaxPriceInput(e.target.value)}
            aria-label="Maximum price"
          />
        </div>
        <Button variant="secondary" size="sm" className="w-full" onClick={applyPriceRange}>
          Apply Price
        </Button>
      </div>

      {/* Toggle Filters */}
      <div className="space-y-3 border-t border-border-subtle pt-5">
        <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium text-ink">
          <span>Discounted Only</span>
          <input
            type="checkbox"
            checked={hasDiscount}
            onChange={(e) => updateParams({ hasDiscount: e.target.checked ? 'true' : null })}
            className="h-4 w-4 accent-forest cursor-pointer"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium text-ink">
          <span>In Stock Only</span>
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateParams({ inStock: e.target.checked ? 'true' : null })}
            className="h-4 w-4 accent-forest cursor-pointer"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div className="gb-container py-8 sm:py-12">
      {/* Editorial Header Banner */}
      <div className="gb-botanical-band relative overflow-hidden rounded-[var(--radius-xl)] px-6 py-7 shadow-[var(--shadow-soft)] ring-1 ring-forest-100/70 sm:px-8 sm:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-fresh-lime/25 blur-3xl"
        />
        <div className="relative z-10 space-y-3">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Shop' }]} />
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
                Fresh Grocery Shop
              </h1>
              <p className="mt-1.5 text-sm text-muted-ink sm:text-base">
                Search, compare prices across local stores, and filter by category, discounts, or
                availability.
              </p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full bg-white/90 px-4 py-1.5 text-xs font-bold text-deep-green shadow-xs ring-1 ring-forest-100">
              {isLoading
                ? 'Loading products...'
                : isError
                  ? 'Catalog offline'
                  : `${total} products found`}
            </span>
          </div>
        </div>
      </div>

      {/* Toolbar: Search + Sort + Mobile Filter Button */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <Input
            placeholder="Search fresh produce, dairy, bakery, rice..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            rightIcon={
              searchInput ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    updateParams({ search: null });
                  }}
                  aria-label="Clear search"
                  className="hover:text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : undefined
            }
          />
        </div>

        <div className="flex items-center gap-2.5 sm:w-auto">
          <div className="min-w-[190px] flex-1 sm:flex-none">
            <Select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              options={[...SORT_OPTIONS]}
            />
          </div>
          <Button
            variant="outline"
            className="lg:hidden shrink-0"
            leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            onClick={() => setMobileFilterOpen(true)}
          >
            Filters
            {activeFilterCount > 0 && ` (${activeFilterCount})`}
          </Button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {urlSearch && (
            <Badge variant="soft" className="gap-1.5 py-1 pl-3 pr-2">
              Search: &ldquo;{urlSearch}&rdquo;
              <button
                type="button"
                aria-label="Remove search filter"
                onClick={() => {
                  setSearchInput('');
                  updateParams({ search: null });
                }}
                className="hover:text-deep-green cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {category && (
            <Badge variant="soft" className="gap-1.5 py-1 pl-3 pr-2">
              {category}
              <button
                type="button"
                aria-label="Remove category filter"
                onClick={() => updateParams({ category: null })}
                className="hover:text-deep-green cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {store && (
            <Badge variant="soft" className="gap-1.5 py-1 pl-3 pr-2">
              Store: {store}
              <button
                type="button"
                aria-label="Remove store filter"
                onClick={() => updateParams({ store: null })}
                className="hover:text-deep-green cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {(minPrice || maxPrice) && (
            <Badge variant="soft" className="gap-1.5 py-1 pl-3 pr-2">
              Price: ${minPrice || '0'} – ${maxPrice || 'Any'}
              <button
                type="button"
                aria-label="Remove price filter"
                onClick={() => {
                  setMinPriceInput('');
                  setMaxPriceInput('');
                  updateParams({ minPrice: null, maxPrice: null });
                }}
                className="hover:text-deep-green cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {hasDiscount && (
            <Badge variant="lime" className="gap-1.5 py-1 pl-3 pr-2">
              Discounted
              <button
                type="button"
                aria-label="Remove discount filter"
                onClick={() => updateParams({ hasDiscount: null })}
                className="hover:text-deep-green cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {inStock && (
            <Badge variant="success" className="gap-1.5 py-1 pl-3 pr-2">
              In Stock
              <button
                type="button"
                aria-label="Remove stock filter"
                onClick={() => updateParams({ inStock: null })}
                className="hover:text-deep-green cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
        </div>
      )}

      {/* Main Content Grid */}
      <div className="mt-7 flex gap-7">
        {/* Desktop Sidebar */}
        <aside className="hidden w-68 shrink-0 lg:block">
          <Card className="gb-glass sticky top-24 p-6 shadow-[var(--shadow-card)]">
            {filterPanel}
          </Card>
        </aside>

        {/* Results */}
        <div className="min-w-0 flex-1">
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="Unable to load products right now"
              description={`${getApiErrorMessage(error)} All shop products load dynamically from the GreenBasket backend API.`}
              action={
                <Button
                  variant="outline"
                  isLoading={isFetching}
                  leftIcon={<RefreshCw className="h-4 w-4" />}
                  onClick={() => refetch()}
                >
                  Retry Connection
                </Button>
              }
            />
          ) : products.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" />}
              title="No matching groceries found"
              description={
                activeFilterCount > 0
                  ? 'Try adjusting or clearing some filters to discover more products.'
                  : 'No products have been published yet. Once store managers add inventory, they will appear here.'
              }
              action={
                activeFilterCount > 0 ? (
                  <Button variant="outline" onClick={clearAllFilters}>
                    Clear All Filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border-subtle pt-6 sm:flex-row">
                  <p className="text-xs text-muted-ink">
                    Page {page} of {totalPages} ({total} total products)
                  </p>
                  <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={(nextPage) => {
                      updateParams({ page: String(nextPage) }, false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Modal */}
      <Modal
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Groceries"
        description="Refine results by category, store, price, or availability."
        footer={
          <Button className="w-full" onClick={() => setMobileFilterOpen(false)}>
            Show Results
          </Button>
        }
      >
        {filterPanel}
      </Modal>
    </div>
  );
}
