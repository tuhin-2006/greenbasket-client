import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CreditCard, MapPin, ShieldCheck, ShoppingBag, Store, Tag, Truck, X } from 'lucide-react';
import { Badge, Breadcrumbs, Button, Card, EmptyState, Input } from '@/components/ui';
import { api, getApiErrorMessage } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { notify } from '@/utils/toast';

const DELIVERY_FEE = 2.5;
const FREE_DELIVERY_THRESHOLD = 40;

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.'),
  phone: z.string().trim().min(6, 'Valid contact number is required.'),
  streetAddress: z.string().trim().min(5, 'Full delivery address is required.'),
  city: z.string().trim().min(2, 'City is required.'),
  notes: z.string().trim().max(300).optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { items, clearCart } = useCartStore();
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'stripe'>('cod');
  const [couponInput, setCouponInput] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const idempotencyKeyRef = useRef<string>(
    `chk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name || '',
      phone: '',
      streetAddress: '',
      city: 'Dhaka',
      notes: '',
    },
  });

  // Group items visually by store for multi-store clarity
  const groupedByStore = useMemo(() => {
    const map = new Map<string, typeof items>();
    items.forEach((item) => {
      const list = map.get(item.storeName) || [];
      list.push(item);
      map.set(item.storeName, list);
    });
    return Array.from(map.entries());
  }, [items]);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  // Match backend rule: free delivery threshold ($40) applies per store order
  const deliveryCharge = groupedByStore.reduce((sum, [, storeItems]) => {
    const storeSubtotal = storeItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
    return sum + (storeSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE);
  }, 0);
  const couponDiscount = appliedCoupon ? Math.min(appliedCoupon.discountAmount, subtotal) : 0;
  const total = Math.max(0, subtotal - couponDiscount) + deliveryCharge;

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setApplyingCoupon(true);
    try {
      const { data } = await api.post<{
        success: boolean;
        message: string;
        data: { code: string; discountAmount: number };
      }>('/coupons/validate', { code, subtotal });
      setAppliedCoupon({ code: data.data.code, discountAmount: data.data.discountAmount });
      notify.success(
        'Coupon applied!',
        `${data.data.code} saved you $${data.data.discountAmount.toFixed(2)}.`,
      );
    } catch (error) {
      setAppliedCoupon(null);
      notify.error('Invalid coupon', getApiErrorMessage(error));
    } finally {
      setApplyingCoupon(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="gb-container py-16">
        <EmptyState
          icon={<ShoppingBag className="h-7 w-7" />}
          title="Nothing to check out"
          description="Add fresh groceries to your basket before proceeding to checkout."
          action={
            <Link to="/shop">
              <Button size="lg">Browse Shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const onSubmit = async (values: CheckoutFormValues) => {
    try {
      const { data } = await api.post<{
        success: boolean;
        message: string;
        data: {
          order: { _id: string };
          orders: Array<{ _id: string }>;
          checkoutGroupId?: string;
        };
      }>('/orders', {
        idempotencyKey: idempotencyKeyRef.current,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        deliveryAddress: values,
        paymentMethod,
        ...(appliedCoupon ? { couponCode: appliedCoupon.code } : {}),
      });

      if (paymentMethod === 'cod') {
        clearCart();
        notify.success('Order placed!', data.message);
        navigate('/dashboard/customer?tab=orders');
        return;
      }

      // Stripe Checkout session (supports multi-store orders via checkoutGroupId)
      const sessionPayload =
        data.data.orders.length > 1 && data.data.checkoutGroupId
          ? { checkoutGroupId: data.data.checkoutGroupId }
          : { orderId: data.data.order._id };
      const sessionRes = await api.post<{ success: boolean; url?: string }>(
        '/payments/create-checkout-session',
        sessionPayload,
      );

      if (sessionRes.data.url) {
        window.location.href = sessionRes.data.url;
      } else {
        clearCart();
        notify.info('Order created', 'Complete payment from your Orders tab.');
        navigate('/dashboard/customer?tab=orders');
      }
    } catch (error) {
      notify.error('Checkout failed', getApiErrorMessage(error));
    }
  };

  return (
    <div className="gb-container py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'My Cart', href: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      <div className="mt-4 border-b border-border-subtle pb-6">
        <h1 className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-muted-ink">
          Enter your delivery details and choose your preferred payment method.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-8 grid gap-8 lg:grid-cols-12"
        noValidate
      >
        {/* Left: Delivery & Payment */}
        <div className="space-y-6 lg:col-span-7">
          <Card className="p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest">
                <MapPin className="h-4.5 w-4.5" />
              </span>
              <h2 className="font-[var(--font-display)] text-lg font-bold text-ink">
                Delivery Address
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Customer Name"
                placeholder="Full name"
                error={errors.fullName?.message}
                {...register('fullName')}
              />
              <Input
                label="Contact Number"
                placeholder="+880 1700-000000"
                error={errors.phone?.message}
                {...register('phone')}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Full Delivery Address"
                  placeholder="House, Road, Block, Area"
                  error={errors.streetAddress?.message}
                  {...register('streetAddress')}
                />
              </div>
              <Input
                label="City"
                placeholder="Dhaka"
                error={errors.city?.message}
                {...register('city')}
              />
              <Input
                label="Delivery Notes (Optional)"
                placeholder="e.g. Call on arrival"
                error={errors.notes?.message}
                {...register('notes')}
              />
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest">
                <CreditCard className="h-4.5 w-4.5" />
              </span>
              <h2 className="font-[var(--font-display)] text-lg font-bold text-ink">
                Payment Method
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`flex items-start gap-3 rounded-[var(--radius-md)] border-2 p-4 text-left transition-all cursor-pointer ${
                  paymentMethod === 'cod'
                    ? 'border-forest bg-forest-50/70'
                    : 'border-border-subtle bg-white hover:border-forest-200'
                }`}
              >
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                <div>
                  <p className="text-sm font-bold text-ink">Cash on Delivery</p>
                  <p className="mt-0.5 text-xs text-muted-ink">Pay cash when groceries arrive.</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('stripe')}
                className={`flex items-start gap-3 rounded-[var(--radius-md)] border-2 p-4 text-left transition-all cursor-pointer ${
                  paymentMethod === 'stripe'
                    ? 'border-forest bg-forest-50/70'
                    : 'border-border-subtle bg-white hover:border-forest-200'
                }`}
              >
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                <div>
                  <p className="text-sm font-bold text-ink">Card (Stripe)</p>
                  <p className="mt-0.5 text-xs text-muted-ink">Secure encrypted online checkout.</p>
                </div>
              </button>
            </div>
          </Card>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <Card className="sticky top-24 overflow-hidden bg-gradient-to-b from-white to-warm-cream/60 p-6 shadow-[var(--shadow-card)] ring-1 ring-forest-100/80">
            <div
              aria-hidden="true"
              className="-mx-6 -mt-6 mb-5 h-1.5 bg-gradient-to-r from-forest via-fresh-lime to-forest"
            />
            <div className="flex items-center justify-between">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-deep-green">
                Order Summary
              </h2>
              {groupedByStore.length > 1 && (
                <Badge variant="lime">{groupedByStore.length} Stores</Badge>
              )}
            </div>

            {groupedByStore.length > 1 && (
              <p className="mt-2 text-xs text-muted-ink">
                Your basket contains items from multiple stores — separate store orders will be
                created automatically.
              </p>
            )}

            <div className="mt-5 space-y-4">
              {groupedByStore.map(([storeName, storeItems]) => (
                <div key={storeName} className="rounded-[var(--radius-md)] bg-warm-cream p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-deep-green">
                    <Store className="h-3.5 w-3.5 text-forest" />
                    {storeName}
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs">
                    {storeItems.map((i) => (
                      <li key={i.productId} className="flex justify-between gap-2 text-ink">
                        <span className="truncate">
                          {i.quantity} × {i.name}
                        </span>
                        <span className="shrink-0 font-semibold">
                          ${(i.price * i.quantity).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Coupon Input */}
            <div className="mt-5 border-t border-border-subtle pt-4">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-deep-green">
                <Tag className="h-3.5 w-3.5 text-forest" />
                Have a discount coupon?
              </label>
              {appliedCoupon ? (
                <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-forest-200 bg-forest-50 px-3 py-2 text-xs font-semibold text-deep-green">
                  <span>
                    {appliedCoupon.code} (−${couponDiscount.toFixed(2)})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput('');
                    }}
                    aria-label="Remove coupon"
                    className="rounded p-0.5 text-muted-ink hover:bg-white hover:text-danger cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter code (e.g. FRESH15)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="h-10 text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    isLoading={applyingCoupon}
                    onClick={handleApplyCoupon}
                    className="shrink-0 h-10"
                  >
                    Apply
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2.5 border-t border-border-subtle pt-4 text-sm">
              <div className="flex justify-between text-muted-ink">
                <span>Subtotal</span>
                <span className="font-semibold text-ink">${subtotal.toFixed(2)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-forest">
                  <span>Coupon Discount ({appliedCoupon?.code})</span>
                  <span className="font-semibold">−${couponDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-ink">
                <span>Delivery Charge</span>
                <span className="font-semibold text-forest">
                  {deliveryCharge === 0 ? 'Free' : `$${deliveryCharge.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-border-subtle pt-3 text-base font-extrabold text-deep-green">
                <span>Final Payable (Est.)</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="mt-6 w-full"
              isLoading={isSubmitting}
              leftIcon={<ShieldCheck className="h-4.5 w-4.5" />}
            >
              {paymentMethod === 'cod' ? 'Place Order (COD)' : 'Continue to Stripe'}
            </Button>
          </Card>
        </aside>
      </form>
    </div>
  );
}
