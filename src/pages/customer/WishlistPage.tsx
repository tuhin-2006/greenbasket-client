import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, ShoppingCart, Store, Trash2 } from 'lucide-react';
import { Badge, Breadcrumbs, Button, Card, EmptyState, ProductCardSkeleton } from '@/components/ui';
import { useWishlist } from '@/hooks/useWishlist';
import { useCartStore } from '@/stores/cartStore';
import { notify } from '@/utils/toast';
import type { Product } from '@/types';

export default function WishlistPage({ embedded = false }: { embedded?: boolean }) {
  const { products, isLoading, toggle } = useWishlist();
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      notify.warning('Out of stock', `${product.name} is currently unavailable.`);
      return;
    }
    const hasDiscount =
      typeof product.discountPrice === 'number' &&
      product.discountPrice > 0 &&
      product.discountPrice < product.price;
    const effectivePrice = hasDiscount ? (product.discountPrice as number) : product.price;
    addItem({
      productId: product._id,
      name: product.name,
      storeName: product.storeName,
      unit: product.unit,
      price: effectivePrice,
      image: product.image,
      stock: product.stock,
    });
    notify.success('Added to basket', `${product.name} (${product.unit}) added to your cart.`);
  };

  return (
    <div className={embedded ? 'space-y-6' : 'gb-container py-8 sm:py-12'}>
      {!embedded && (
        <>
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'My Wishlist' }]} />

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-border-subtle pb-6">
            <div>
              <h1 className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
                My Wishlist
              </h1>
              <p className="mt-1 text-sm text-muted-ink">
                {products.length === 0
                  ? 'Save your favorite grocery items for quick reordering.'
                  : `${products.length} saved item(s) waiting for your next basket.`}
              </p>
            </div>
            <Link to="/shop">
              <Button variant="outline" size="sm" leftIcon={<ShoppingBag className="h-4 w-4" />}>
                Continue Shopping
              </Button>
            </Link>
          </div>
        </>
      )}

      <div className={embedded ? '' : 'mt-8'}>
        {isLoading ? (
          <div
            className={
              embedded
                ? 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'grid gap-5 sm:grid-cols-2 lg:grid-cols-4'
            }
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-7 w-7" />}
            title="Your wishlist is empty"
            description="Tap the heart icon on any product card to save items here and move them to your cart anytime."
            action={
              <Link to="/shop">
                <Button size="lg" leftIcon={<ShoppingBag className="h-4 w-4" />}>
                  Browse Shop
                </Button>
              </Link>
            }
          />
        ) : (
          <div
            className={
              embedded
                ? 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'grid gap-5 sm:grid-cols-2 lg:grid-cols-4'
            }
          >
            {products.map((product) => {
              const hasDiscount =
                typeof product.discountPrice === 'number' &&
                product.discountPrice > 0 &&
                product.discountPrice < product.price;
              const effectivePrice = hasDiscount
                ? (product.discountPrice as number)
                : product.price;
              const inStock = product.stock > 0;

              return (
                <Card
                  key={product._id}
                  interactive
                  className="group flex h-full flex-col overflow-hidden bg-white shadow-[var(--shadow-card)] ring-1 ring-border-subtle/60"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-dark">
                    <Link to={`/products/${product._id}`}>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      />
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggle(product._id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-danger shadow-sm transition-transform hover:scale-105 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-ink">
                      <Badge variant="soft">{product.category}</Badge>
                      <span>{product.unit}</span>
                    </div>
                    <Link
                      to={`/products/${product._id}`}
                      className="mt-2.5 line-clamp-1 font-[var(--font-display)] text-base font-bold text-ink hover:text-forest"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-ink">
                      <Store className="h-3.5 w-3.5 text-forest/80" />
                      <span className="truncate">{product.storeName}</span>
                    </p>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-[var(--font-display)] text-lg font-extrabold text-deep-green">
                        ${effectivePrice.toFixed(2)}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs text-muted-ink line-through">
                          ${product.price.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <div className="mt-auto pt-4">
                      <Button
                        size="sm"
                        className="w-full"
                        disabled={!inStock}
                        leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}
                        onClick={() => handleAddToCart(product)}
                      >
                        {inStock ? 'Add to Cart' : 'Out of Stock'}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
