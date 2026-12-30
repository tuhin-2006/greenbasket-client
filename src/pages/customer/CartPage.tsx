import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, ShoppingCart, Store, Trash2 } from 'lucide-react';
import { Breadcrumbs, Button, Card, EmptyState } from '@/components/ui';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { notify } from '@/utils/toast';

const DELIVERY_FEE = 2.5;
const FREE_DELIVERY_THRESHOLD = 40;

export default function CartPage({ embedded = false }: { embedded?: boolean }) {
  const user = useAuthStore((state) => state.user);
  const { items, updateQuantity, removeItem, clearCart } = useCartStore();

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCharge = useMemo(() => {
    if (items.length === 0) return 0;
    const storeTotals = new Map<string, number>();
    items.forEach((item) => {
      storeTotals.set(
        item.storeName,
        (storeTotals.get(item.storeName) || 0) + item.price * item.quantity,
      );
    });
    return Array.from(storeTotals.values()).reduce(
      (sum, storeTotal) => sum + (storeTotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE),
      0,
    );
  }, [items]);
  const total = subtotal + deliveryCharge;

  const handleQty = async (productId: string, nextQty: number, stock?: number) => {
    if (typeof stock === 'number' && nextQty > stock) {
      notify.warning('Stock limit reached', `Only ${stock} unit(s) available in stock.`);
      return;
    }
    updateQuantity(productId, nextQty);
    if (user) {
      try {
        await api.patch(`/cart/items/${productId}`, { quantity: nextQty });
      } catch {
        // Keep local cart responsive while offline
      }
    }
  };

  const handleRemove = async (productId: string, name: string) => {
    removeItem(productId);
    notify.info('Removed', `${name} was removed from your basket.`);
    if (user) {
      try {
        await api.delete(`/cart/items/${productId}`);
      } catch {
        // Ignore when API offline
      }
    }
  };

  const handleClear = async () => {
    clearCart();
    notify.info('Cart cleared', 'All items have been removed.');
    if (user) {
      try {
        await api.delete('/cart');
      } catch {
        // Ignore when API offline
      }
    }
  };

  return (
    <div className={embedded ? 'space-y-6' : 'gb-container py-8 sm:py-12'}>
      {!embedded && (
        <>
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'My Cart' }]} />

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-border-subtle pb-6">
            <div>
              <h1 className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
                My Cart
              </h1>
              <p className="mt-1 text-sm text-muted-ink">
                {totalQuantity === 0
                  ? 'Your shopping basket is currently empty.'
                  : `${totalQuantity} item(s) ready for checkout.`}
              </p>
            </div>
            {items.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-danger hover:bg-danger-soft hover:text-danger"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={handleClear}
              >
                Clear Cart
              </Button>
            )}
          </div>
        </>
      )}

      {embedded && items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-muted-ink">
            {totalQuantity} item(s) ready for checkout.
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="text-danger hover:bg-danger-soft hover:text-danger"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={handleClear}
          >
            Clear Cart
          </Button>
        </div>
      )}

      {items.length === 0 ? (
        <div className={embedded ? '' : 'mt-10'}>
          <EmptyState
            icon={<ShoppingCart className="h-7 w-7" />}
            title="Your basket is empty"
            description="Browse fresh vegetables, seasonal fruits, dairy, and pantry staples to start building your order."
            action={
              <Link to="/shop">
                <Button size="lg" leftIcon={<ShoppingBag className="h-4 w-4" />}>
                  Browse Shop
                </Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className={embedded ? 'grid gap-6 xl:grid-cols-12' : 'mt-8 grid gap-8 lg:grid-cols-12'}>
          {/* Cart Items */}
          <div className={embedded ? 'space-y-4 xl:col-span-8' : 'space-y-4 lg:col-span-8'}>
            {items.map((item) => (
              <Card
                key={item.productId}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-24 w-full shrink-0 rounded-[var(--radius-md)] bg-cream-dark object-cover sm:h-24 sm:w-24"
                />

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${item.productId}`}
                    className="font-[var(--font-display)] text-base font-bold text-ink hover:text-forest"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-ink">
                    <Store className="h-3.5 w-3.5 text-forest" />
                    {item.storeName} · {item.unit}
                  </p>
                  <p className="mt-2 font-[var(--font-display)] text-sm font-bold text-deep-green">
                    ${item.price.toFixed(2)} each
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="inline-flex h-9 items-center rounded-full border border-border-strong bg-white px-1">
                    <button
                      type="button"
                      onClick={() => handleQty(item.productId, item.quantity - 1, item.stock)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-ink hover:bg-forest-50 hover:text-forest cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2rem] text-center text-sm font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={typeof item.stock === 'number' && item.quantity >= item.stock}
                      onClick={() => handleQty(item.productId, item.quantity + 1, item.stock)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-ink hover:bg-forest-50 hover:text-forest disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-[var(--font-display)] text-base font-extrabold text-deep-green">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.productId, item.name)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-lg p-1.5 text-muted-ink hover:bg-danger-soft hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Summary */}
          <aside className={embedded ? 'xl:col-span-4' : 'lg:col-span-4'}>
            <Card className="sticky top-24 overflow-hidden bg-gradient-to-b from-white to-warm-cream/60 p-6 shadow-[var(--shadow-card)] ring-1 ring-forest-100/80">
              <div
                aria-hidden="true"
                className="-mx-6 -mt-6 mb-5 h-1.5 bg-gradient-to-r from-forest via-fresh-lime to-forest"
              />
              <h2 className="font-[var(--font-display)] text-lg font-bold text-deep-green">
                Cart Summary
              </h2>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-muted-ink">
                  <span>Total Quantity</span>
                  <span className="font-semibold text-ink">{totalQuantity}</span>
                </div>
                <div className="flex justify-between text-muted-ink">
                  <span>Subtotal</span>
                  <span className="font-semibold text-ink">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-ink">
                  <span>Est. Delivery</span>
                  <span className="font-semibold text-forest">
                    {deliveryCharge === 0 ? 'Free' : `$${deliveryCharge.toFixed(2)}`}
                  </span>
                </div>
                <div className="border-t border-border-subtle pt-3">
                  <div className="flex justify-between text-base font-extrabold text-deep-green">
                    <span>Estimated Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-ink">
                    Final prices, discounts, and delivery fees are verified on the server at
                    checkout.
                  </p>
                </div>
              </div>

              <Link to="/checkout" className="mt-6 block">
                <Button size="lg" className="w-full" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Proceed to Checkout
                </Button>
              </Link>
              <Link
                to="/shop"
                className="mt-3 block text-center text-xs font-semibold text-forest hover:underline"
              >
                Continue Shopping
              </Link>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}
