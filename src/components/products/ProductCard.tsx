import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Check, Eye, Heart, ShoppingCart, Star, Store } from 'lucide-react';
import { Badge, Button, Card, TiltCard } from '@/components/ui';
import { useWishlist } from '@/hooks/useWishlist';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { notify } from '@/utils/toast';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const addItem = useCartStore((state) => state.addItem);
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(product._id);
  const [justAdded, setJustAdded] = useState(false);

  const quantityInCart = useCartStore(
    (state) => state.items.find((i) => i.productId === product._id)?.quantity || 0,
  );

  useEffect(() => {
    if (!justAdded) return;
    const t = window.setTimeout(() => setJustAdded(false), 1200);
    return () => window.clearTimeout(t);
  }, [justAdded]);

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
    if (!user) {
      notify.info('Sign in required', 'Please sign in to add items to your cart.');
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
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
    setJustAdded(true);
    notify.success('Added to basket', `${product.name} (${product.unit}) added to your cart.`);
  };

  return (
    <TiltCard maxTilt={5}>
      <Card
        interactive
        className="group flex h-full flex-col overflow-hidden bg-white shadow-[var(--shadow-card)] ring-1 ring-border-subtle/60"
      >
        {/* Image Frame with subtle zoom & floating glass overlays */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-cream-dark to-forest-50">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-deep-green/25 via-transparent to-black/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {hasDiscount && (
              <Badge
                variant="lime"
                className="shadow-[0_6px_16px_-4px_rgba(10,53,36,0.3)] ring-1 ring-white/50"
              >
                -{discountPercent}% OFF
              </Badge>
            )}
          </div>

          <div className="absolute right-3 top-3 flex items-center gap-1.5">
            <Badge
              variant={!inStock ? 'danger' : lowStock ? 'warning' : 'success'}
              className="shadow-[0_6px_16px_-4px_rgba(10,53,36,0.25)] backdrop-blur-md"
            >
              {!inStock ? 'Out of Stock' : lowStock ? `Only ${product.stock} left` : 'In Stock'}
            </Badge>
            <motion.button
              type="button"
              whileTap={{ scale: 0.82 }}
              onClick={() => toggle(product._id)}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-[0_6px_16px_-4px_rgba(10,53,36,0.22)] ring-1 ring-white/80 backdrop-blur-md transition-colors hover:bg-white cursor-pointer ${
                saved ? 'text-red-500' : 'text-muted-ink hover:text-red-500'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
            </motion.button>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-ink">
            <span className="truncate rounded-full bg-gradient-to-r from-forest-50 to-lime-soft/60 px-2.5 py-0.5 font-semibold text-forest ring-1 ring-forest-100/80">
              {product.category}
            </span>
            <span className="shrink-0 rounded-md bg-warm-cream px-2 py-0.5 text-[11px] font-medium text-muted-ink">
              {product.unit}
            </span>
          </div>

          <h3 className="mt-3 line-clamp-1 font-[var(--font-display)] text-[17px] font-bold tracking-tight text-ink transition-colors group-hover:text-deep-green">
            {product.name}
          </h3>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-ink">
            <Store className="h-3.5 w-3.5 shrink-0 text-forest/75" />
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
            <span className="font-[var(--font-display)] text-[22px] font-extrabold tracking-tight text-deep-green">
              ${effectivePrice.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-xs font-medium text-muted-ink/85 line-through">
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
                className="w-full rounded-xl"
                leftIcon={<Eye className="h-3.5 w-3.5" />}
              >
                Details
              </Button>
            </Link>
            <Button
              size="sm"
              className={`w-full rounded-xl ${justAdded ? 'from-emerald-600 to-emerald-700' : ''}`}
              disabled={!inStock}
              leftIcon={
                justAdded ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <ShoppingCart className="h-3.5 w-3.5" />
                )
              }
              onClick={handleAddToCart}
            >
              {!inStock ? 'Sold Out' : justAdded ? 'Added!' : 'Add'}
            </Button>
          </div>
        </div>
      </Card>
    </TiltCard>
  );
}
