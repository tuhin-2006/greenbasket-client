import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingCart, Star, Store } from 'lucide-react';
import { Badge, Button, Card, HoverLift } from '@/components/ui';
import { useWishlist } from '@/hooks/useWishlist';
import { useCartStore } from '@/stores/cartStore';
import { notify } from '@/utils/toast';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(product._id);
  const quantityInCart = useCartStore(
    (state) => state.items.find((i) => i.productId === product._id)?.quantity || 0,
  );

  const hasDiscount =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const effectivePrice = hasDiscount ? (product.discountPrice as number) : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;

  const inStock = product.stock > 0;
  const lowStock = inStock && product.stock <= 5;
  const reachedStockLimit = inStock && quantityInCart >= product.stock;

  const handleAddToCart = () => {
    if (!inStock) return;
    if (reachedStockLimit) {
      notify.warning('Stock limit reached', `Only ${product.stock} available in stock.`);
      return;
    }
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
    <HoverLift className="h-full">
      <Card interactive className="flex h-full flex-col overflow-hidden">
        {/* Image */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-dark">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {hasDiscount && (
              <Badge variant="lime" className="shadow-sm">
                -{discountPercent}% OFF
              </Badge>
            )}
          </div>
          <div className="absolute right-3 top-3 flex items-center gap-1.5">
            <Badge
              variant={!inStock ? 'danger' : lowStock ? 'warning' : 'success'}
              className="shadow-sm"
            >
              {!inStock ? 'Out of Stock' : lowStock ? `Only ${product.stock} left` : 'In Stock'}
            </Badge>
            <button
              type="button"
              onClick={() => toggle(product._id)}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`flex h-7 w-7 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform hover:scale-110 cursor-pointer ${
                saved ? 'text-red-500' : 'text-muted-ink hover:text-red-500'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-ink">
            <span className="truncate rounded-full bg-forest-50 px-2.5 py-0.5 text-forest">
              {product.category}
            </span>
            <span className="shrink-0">{product.unit}</span>
          </div>

          <h3 className="mt-3 line-clamp-1 font-[var(--font-display)] text-base font-bold text-ink">
            {product.name}
          </h3>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-ink">
            <Store className="h-3.5 w-3.5 shrink-0 text-forest/80" />
            <span className="truncate">{product.storeName}</span>
          </p>

          {(product.reviewCount ?? 0) > 0 && (
            <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-amber-600">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>{(product.averageRating ?? 0).toFixed(1)}</span>
              <span className="font-normal text-muted-ink">({product.reviewCount})</span>
            </p>
          )}

          {/* Price */}
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-[var(--font-display)] text-xl font-extrabold text-deep-green">
              ${effectivePrice.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-xs font-medium text-muted-ink line-through">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="mt-auto grid grid-cols-1 gap-2 pt-4 min-[360px]:grid-cols-2">
            <Link to={`/products/${product._id}`} className="w-full">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                leftIcon={<Eye className="h-3.5 w-3.5" />}
              >
                Details
              </Button>
            </Link>
            <Button
              size="sm"
              className="w-full"
              disabled={!inStock}
              leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}
              onClick={handleAddToCart}
            >
              {inStock ? 'Add' : 'Sold Out'}
            </Button>
          </div>
        </div>
      </Card>
    </HoverLift>
  );
}
