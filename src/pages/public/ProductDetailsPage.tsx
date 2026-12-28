import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { ProductCard } from '@/components/products/ProductCard';
import { ProductReviewsSection } from '@/components/products/ProductReviewsSection';
import { useWishlist } from '@/hooks/useWishlist';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  EmptyState,
  ProductCardSkeleton,
  Skeleton,
} from '@/components/ui';
import { useProductDetails, useRelatedProducts } from '@/hooks/useCatalog';
import { getApiErrorMessage } from '@/services/api';
import { useCartStore } from '@/stores/cartStore';
import { notify } from '@/utils/toast';

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading, isError, error, refetch, isFetching } = useProductDetails(id);
  const { data: relatedProducts, isLoading: relatedLoading } = useRelatedProducts(
    product?.category,
    product?._id,
  );

  const addItem = useCartStore((state) => state.addItem);
  const { isSaved, toggle } = useWishlist();
  const saved = product ? isSaved(product._id) : false;
  const quantityInCart = useCartStore(
    (state) => state.items.find((i) => i.productId === id)?.quantity || 0,
  );

  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);

  const galleryImages = product
    ? Array.from(new Set([product.image, ...(product.images || [])].filter(Boolean)))
    : [];

  useEffect(() => {
    if (product?.image) {
      setSelectedImage(product.image);
      setQuantity(1);
    }
  }, [product?._id, product?.image]);

  if (isLoading) {
    return (
      <div className="gb-container py-10">
        <Skeleton className="h-5 w-48" />
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <Skeleton className="aspect-square w-full rounded-[var(--radius-xl)]" />
            <div className="grid grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="aspect-square rounded-[var(--radius-md)]" />
              ))}
            </div>
          </div>
          <div className="space-y-5 lg:col-span-6">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="gb-container py-16">
        <EmptyState
          icon={<RefreshCw className="h-6 w-6" />}
          title="Could not load product details"
          description={getApiErrorMessage(error)}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/shop">
                <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Back to Shop
                </Button>
              </Link>
              <Button
                isLoading={isFetching}
                leftIcon={<RefreshCw className="h-4 w-4" />}
                onClick={() => refetch()}
              >
                Retry
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const hasDiscount =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const effectivePrice = hasDiscount ? (product.discountPrice as number) : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;

  const inStock = product.stock > 0;
  const remainingStock = Math.max(0, product.stock - quantityInCart);

  const handleDecrease = () => setQuantity((prev) => Math.max(1, prev - 1));
  const handleIncrease = () =>
    setQuantity((prev) => Math.min(Math.max(1, remainingStock), prev + 1));

  const handleAddToCart = () => {
    if (!inStock) return;
    if (remainingStock <= 0) {
      notify.warning(
        'Stock limit reached',
        `You already have all ${product.stock} available units in your cart.`,
      );
      return;
    }
    const qtyToAdd = Math.min(quantity, remainingStock);
    addItem(
      {
        productId: product._id,
        name: product.name,
        storeName: product.storeName,
        unit: product.unit,
        price: effectivePrice,
        image: product.image,
        stock: product.stock,
      },
      qtyToAdd,
    );
    notify.success('Added to basket', `${qtyToAdd} × ${product.name} added to your cart.`);
    setQuantity(1);
  };

  return (
    <div className="gb-container py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Shop', href: '/shop' },
          {
            label: product.category,
            href: `/shop?category=${encodeURIComponent(product.category)}`,
          },
          { label: product.name },
        ]}
      />

      {/* Main Details Layout */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Image Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div className="group relative overflow-hidden rounded-[var(--radius-xl)] bg-white shadow-[var(--shadow-card)] ring-1 ring-border-subtle/60">
            <img
              src={selectedImage || product.image}
              alt={product.name}
              className="aspect-square w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            {hasDiscount && (
              <Badge
                variant="lime"
                className="absolute left-4 top-4 px-3.5 py-1 text-xs shadow-[0_8px_18px_-4px_rgba(10,53,36,0.3)] ring-1 ring-white/50"
              >
                Save {discountPercent}%
              </Badge>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
              {galleryImages.map((imgUrl, idx) => {
                const active = imgUrl === (selectedImage || product.image);
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(imgUrl)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={`overflow-hidden rounded-[var(--radius-md)] border-2 transition-all cursor-pointer ${
                      active
                        ? 'border-forest ring-2 ring-forest/20'
                        : 'border-border-subtle opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt="" className="aspect-square w-full object-cover" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="soft">{product.category}</Badge>
            <Badge variant={!inStock ? 'danger' : product.stock <= 5 ? 'warning' : 'success'}>
              {!inStock
                ? 'Out of Stock'
                : product.stock <= 5
                  ? `Low Stock · ${product.stock} left`
                  : `In Stock · ${product.stock} available`}
            </Badge>
          </div>

          <h1 className="mt-4 font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-2 text-sm font-medium text-muted-ink">Unit: {product.unit}</p>

          {(product.reviewCount ?? 0) > 0 && (
            <div className="mt-2.5 flex items-center gap-1.5 text-sm font-semibold text-amber-600">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span>{(product.averageRating ?? 0).toFixed(1)}</span>
              <span className="text-xs font-normal text-muted-ink">
                ({product.reviewCount} verified review{product.reviewCount === 1 ? '' : 's'})
              </span>
            </div>
          )}

          {/* Pricing */}
          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-[var(--font-display)] text-4xl font-extrabold text-deep-green">
              ${effectivePrice.toFixed(2)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg font-medium text-muted-ink line-through">
                  ${product.price.toFixed(2)}
                </span>
                <Badge variant="lime">-{discountPercent}% OFF</Badge>
              </>
            )}
          </div>

          {/* Description */}
          <p className="mt-5 text-sm leading-relaxed text-ink/85 sm:text-base">
            {product.description ||
              'Fresh, quality-checked grocery product sourced from our partner store.'}
          </p>

          {/* Store Card */}
          <Card className="mt-6 flex items-center gap-4 bg-forest-50/60 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest text-fresh-lime">
              <Store className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-ink">Sold &amp; fulfilled by</p>
              <p className="truncate font-[var(--font-display)] text-sm font-bold text-deep-green">
                {product.storeName}
              </p>
              {product.storeAddress && (
                <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-ink">
                  <MapPin className="h-3 w-3 shrink-0" />
                  {product.storeAddress}
                </p>
              )}
            </div>
          </Card>

          {/* Quantity & Add to Cart */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex h-12 items-center justify-between rounded-[var(--radius-md)] border border-border-strong bg-white px-2 sm:w-36">
              <button
                type="button"
                onClick={handleDecrease}
                disabled={!inStock || quantity <= 1}
                aria-label="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center rounded-md text-ink transition-colors hover:bg-forest-50 hover:text-forest disabled:opacity-40 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[2rem] text-center font-[var(--font-display)] text-base font-bold text-ink">
                {quantity}
              </span>
              <button
                type="button"
                onClick={handleIncrease}
                disabled={!inStock || quantity >= remainingStock}
                aria-label="Increase quantity"
                className="flex h-8 w-8 items-center justify-center rounded-md text-ink transition-colors hover:bg-forest-50 hover:text-forest disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              size="lg"
              className="flex-1"
              disabled={!inStock || remainingStock <= 0}
              leftIcon={<ShoppingCart className="h-4.5 w-4.5" />}
              onClick={handleAddToCart}
            >
              {!inStock
                ? 'Out of Stock'
                : remainingStock <= 0
                  ? 'Max Stock in Cart'
                  : `Add to Cart — $${(effectivePrice * quantity).toFixed(2)}`}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
              onClick={() => toggle(product._id)}
              className={saved ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100' : ''}
            >
              <Heart className={`h-4.5 w-4.5 ${saved ? 'fill-current' : ''}`} />
            </Button>
          </div>

          {quantityInCart > 0 && (
            <p className="mt-2.5 text-xs font-medium text-forest">
              {quantityInCart} already in your cart ({remainingStock} remaining in stock).
            </p>
          )}

          {/* Guarantees */}
          <div className="mt-7 grid gap-3 border-t border-border-subtle pt-5 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 text-xs font-medium text-muted-ink">
              <Truck className="h-4 w-4 text-forest" />
              Same-day doorstep delivery
            </div>
            <div className="flex items-center gap-2.5 text-xs font-medium text-muted-ink">
              <ShieldCheck className="h-4 w-4 text-forest" />
              Quality &amp; freshness checked
            </div>
          </div>
        </div>
      </div>

      {/* Verified Purchase Reviews & Ratings */}
      <ProductReviewsSection productId={product._id} />

      {/* Related Products */}
      <section className="mt-16 border-t border-border-subtle pt-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest">
              More from {product.category}
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-ink">
              Related products
            </h2>
          </div>
          <Link to={`/shop?category=${encodeURIComponent(product.category)}`}>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </Link>
        </div>

        <div className="mt-6">
          {relatedLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : !relatedProducts || relatedProducts.length === 0 ? (
            <EmptyState
              title="No related products yet"
              description="Explore more aisles in the shop to fill your weekly basket."
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
