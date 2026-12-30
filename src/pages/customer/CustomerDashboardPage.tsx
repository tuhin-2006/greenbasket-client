import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, Eye, Package, RefreshCw, ShoppingBag, XCircle } from 'lucide-react';
import { ProfileManager } from '@/components/dashboard/ProfileManager';
import CartPage from '@/pages/customer/CartPage';
import WishlistPage from '@/pages/customer/WishlistPage';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  StatCardSkeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/components/ui';
import { api, getApiErrorMessage } from '@/services/api';
import { notify } from '@/utils/toast';

interface OrderRecord {
  _id: string;
  orderNumber: string;
  storeName: string;
  totalAmount: number;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  items: Array<{ name: string; unit: string; quantity: number; lineTotal: number }>;
  deliveryAddress?: { fullName: string; phone: string; streetAddress: string; city: string };
}

interface CustomerOverview {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSpent: number;
  recentOrders: OrderRecord[];
}

function getStatusVariant(status: string) {
  if (status === 'delivered' || status === 'paid') return 'success';
  if (status === 'cancelled' || status === 'failed') return 'danger';
  if (status === 'pending' || status === 'unpaid') return 'warning';
  return 'info';
}

export default function CustomerDashboardPage() {
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'overview';
  const queryClient = useQueryClient();

  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  const overviewQuery = useQuery({
    queryKey: ['customer', 'overview'],
    queryFn: async () => {
      const { data } = await api.get<{ data: CustomerOverview }>('/customer/overview');
      return data.data;
    },
    retry: 0,
  });

  const ordersQuery = useQuery({
    queryKey: ['customer', 'orders'],
    queryFn: async () => {
      const { data } = await api.get<{ data: OrderRecord[] }>('/orders/my');
      return data.data;
    },
    retry: 0,
    enabled: tab === 'orders',
  });

  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);

  const handleRetryPayment = async (orderId: string) => {
    setPayingOrderId(orderId);
    try {
      const { data } = await api.post<{ success: boolean; url?: string }>(
        '/payments/create-checkout-session',
        { orderId },
      );
      if (data.url) {
        window.location.href = data.url;
      } else {
        notify.error('Payment unavailable', 'Could not start Stripe checkout session.');
      }
    } catch (error) {
      notify.error('Payment failed', getApiErrorMessage(error));
    } finally {
      setPayingOrderId(null);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      notify.success('Order cancelled', 'Stock has been restored.');
      queryClient.invalidateQueries({ queryKey: ['customer'] });
    } catch (error) {
      notify.error('Could not cancel order', getApiErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-extrabold text-deep-green sm:text-3xl">
            {tab === 'cart'
              ? 'My Cart'
              : tab === 'wishlist'
                ? 'My Wishlist'
                : tab === 'orders'
                  ? 'My Orders'
                  : tab === 'profile'
                    ? 'Profile Settings'
                    : 'Customer Overview'}
          </h1>
          <p className="mt-1 text-sm text-muted-ink">
            {tab === 'cart'
              ? 'Review your basket items and proceed to checkout.'
              : tab === 'wishlist'
                ? 'Save your favorite grocery items for quick reordering.'
                : tab === 'orders'
                  ? 'Track deliveries, inspect order snapshots, or cancel eligible orders.'
                  : tab === 'profile'
                    ? 'Keep your personal contact details up to date.'
                    : 'Live summary of your grocery orders and recent activity.'}
          </p>
        </div>
        <Link to="/shop">
          <Button size="sm" leftIcon={<ShoppingBag className="h-4 w-4" />}>
            Shop Groceries
          </Button>
        </Link>
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <>
          {overviewQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <StatCardSkeleton key={i} />
              ))}
            </div>
          ) : overviewQuery.isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="Unable to load dashboard stats"
              description={getApiErrorMessage(overviewQuery.error)}
              action={
                <Button variant="outline" size="sm" onClick={() => overviewQuery.refetch()}>
                  Retry
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Total Orders',
                    value: overviewQuery.data?.totalOrders ?? 0,
                    icon: <Package className="h-5 w-5" />,
                    tone: 'bg-forest-50 text-forest',
                  },
                  {
                    label: 'Pending Orders',
                    value: overviewQuery.data?.pendingOrders ?? 0,
                    icon: <Clock className="h-5 w-5" />,
                    tone: 'bg-warning-soft text-warning',
                  },
                  {
                    label: 'Completed Orders',
                    value: overviewQuery.data?.completedOrders ?? 0,
                    icon: <CheckCircle2 className="h-5 w-5" />,
                    tone: 'bg-forest-100 text-deep-green',
                  },
                  {
                    label: 'Cancelled Orders',
                    value: overviewQuery.data?.cancelledOrders ?? 0,
                    icon: <XCircle className="h-5 w-5" />,
                    tone: 'bg-danger-soft text-danger',
                  },
                ].map((stat) => (
                  <Card
                    key={stat.label}
                    className="group relative overflow-hidden bg-gradient-to-b from-white to-warm-cream/60 p-5 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:ring-forest-200 hover:shadow-[var(--shadow-hover)]"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-forest via-fresh-lime to-forest opacity-0 transition-opacity group-hover:opacity-100"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-ink">{stat.label}</span>
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.tone}`}
                      >
                        {stat.icon}
                      </span>
                    </div>
                    <p className="mt-3 font-[var(--font-display)] text-3xl font-extrabold text-ink">
                      {stat.value}
                    </p>
                  </Card>
                ))}
              </div>

              <div className="space-y-3">
                <h2 className="font-[var(--font-display)] text-lg font-bold text-ink">
                  Recent Orders
                </h2>
                {!overviewQuery.data?.recentOrders?.length ? (
                  <EmptyState
                    title="No orders placed yet"
                    description="Your recent grocery orders and delivery statuses will show up here."
                    action={
                      <Link to="/shop">
                        <Button size="sm">Start Shopping</Button>
                      </Link>
                    }
                  />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order #</TableHead>
                        <TableHead>Store</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {overviewQuery.data.recentOrders.map((order) => (
                        <TableRow key={order._id}>
                          <TableCell className="font-mono text-xs font-semibold text-deep-green">
                            {order.orderNumber}
                          </TableCell>
                          <TableCell>{order.storeName}</TableCell>
                          <TableCell className="font-semibold">
                            ${order.totalAmount.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusVariant(order.paymentStatus)}>
                              {order.paymentStatus}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusVariant(order.orderStatus)}>
                              {order.orderStatus.replace(/_/g, ' ')}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </>
          )}
        </>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <>
          {ordersQuery.isLoading ? (
            <TableSkeleton rows={5} cols={6} />
          ) : ordersQuery.isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="Could not load orders"
              description={getApiErrorMessage(ordersQuery.error)}
              action={
                <Button variant="outline" size="sm" onClick={() => ordersQuery.refetch()}>
                  Retry
                </Button>
              }
            />
          ) : !ordersQuery.data?.length ? (
            <EmptyState
              title="No orders yet"
              description="Once you place an order, you can track progress and manage cancellations here."
              action={
                <Link to="/shop">
                  <Button size="sm">Browse Groceries</Button>
                </Link>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Store</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ordersQuery.data.map((order) => (
                  <TableRow key={order._id}>
                    <TableCell className="font-mono text-xs font-semibold text-deep-green">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell>{order.storeName}</TableCell>
                    <TableCell className="text-xs text-muted-ink">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-semibold">${order.totalAmount.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(order.paymentStatus)}>
                        {order.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(order.orderStatus)}>
                        {order.orderStatus.replace(/_/g, ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => setSelectedOrder(order)}
                        >
                          Details
                        </Button>
                        {order.paymentMethod === 'stripe' &&
                          order.paymentStatus !== 'paid' &&
                          order.orderStatus !== 'cancelled' && (
                            <Button
                              size="sm"
                              isLoading={payingOrderId === order._id}
                              onClick={() => handleRetryPayment(order._id)}
                            >
                              Pay Now
                            </Button>
                          )}
                        {['pending', 'confirmed'].includes(order.orderStatus) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-danger hover:bg-danger-soft hover:text-danger"
                            onClick={() => handleCancelOrder(order._id)}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </>
      )}

      {/* CART TAB */}
      {tab === 'cart' && <CartPage embedded />}

      {/* WISHLIST TAB */}
      {tab === 'wishlist' && <WishlistPage embedded />}

      {/* PROFILE TAB */}
      {tab === 'profile' && <ProfileManager showAddresses />}

      {/* Order Details Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : ''}
        description={selectedOrder ? `Store: ${selectedOrder.storeName}` : ''}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="rounded-[var(--radius-md)] bg-warm-cream p-3.5">
              <p className="text-xs font-bold uppercase text-muted-ink">Delivery Address</p>
              <p className="mt-1 font-semibold text-ink">
                {selectedOrder.deliveryAddress?.fullName}
              </p>
              <p className="text-xs text-muted-ink">{selectedOrder.deliveryAddress?.phone}</p>
              <p className="text-xs text-muted-ink">
                {selectedOrder.deliveryAddress?.streetAddress},{' '}
                {selectedOrder.deliveryAddress?.city}
              </p>
            </div>

            <div className="divide-y divide-border-subtle">
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between py-2.5">
                  <span>
                    {item.quantity} × {item.name} ({item.unit})
                  </span>
                  <span className="font-semibold">${item.lineTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 border-t border-border-subtle pt-3">
              <div className="flex justify-between text-muted-ink">
                <span>Subtotal</span>
                <span>${selectedOrder.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-forest">
                <span>Discount</span>
                <span>-${selectedOrder.discount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-ink">
                <span>Delivery</span>
                <span>${selectedOrder.deliveryCharge.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-extrabold text-deep-green">
                <span>Total</span>
                <span>${selectedOrder.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
