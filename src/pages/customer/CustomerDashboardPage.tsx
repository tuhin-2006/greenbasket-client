import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Clock,
  Eye,
  Package,
  RefreshCw,
  ShoppingBag,
  User,
  XCircle,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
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
import { useAuthStore } from '@/stores/authStore';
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
  const { user, setAuth } = useAuthStore();

  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileAvatar, setProfileAvatar] = useState(user?.avatarUrl || '');
  const [savingProfile, setSavingProfile] = useState(false);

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

  const handleCancelOrder = async (orderId: string) => {
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      notify.success('Order cancelled', 'Stock has been restored.');
      queryClient.invalidateQueries({ queryKey: ['customer'] });
    } catch (error) {
      notify.error('Could not cancel order', getApiErrorMessage(error));
    }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const { data } = await api.patch('/users/profile', {
        name: profileName,
        avatarUrl: profileAvatar,
      });
      setAuth(data.user);
      notify.success('Profile updated', 'Your personal details have been saved.');
    } catch (error) {
      notify.error('Update failed', getApiErrorMessage(error));
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-extrabold text-deep-green sm:text-3xl">
            {tab === 'orders' ? 'My Orders' : tab === 'profile' ? 'Profile Settings' : 'Customer Overview'}
          </h1>
          <p className="mt-1 text-sm text-muted-ink">
            {tab === 'orders'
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
                  { label: 'Total Orders', value: overviewQuery.data?.totalOrders ?? 0, icon: <Package className="h-5 w-5" />, tone: 'bg-forest-50 text-forest' },
                  { label: 'Pending Orders', value: overviewQuery.data?.pendingOrders ?? 0, icon: <Clock className="h-5 w-5" />, tone: 'bg-warning-soft text-warning' },
                  { label: 'Completed Orders', value: overviewQuery.data?.completedOrders ?? 0, icon: <CheckCircle2 className="h-5 w-5" />, tone: 'bg-forest-100 text-deep-green' },
                  { label: 'Cancelled Orders', value: overviewQuery.data?.cancelledOrders ?? 0, icon: <XCircle className="h-5 w-5" />, tone: 'bg-danger-soft text-danger' },
                ].map((stat) => (
                  <Card key={stat.label} className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-ink">{stat.label}</span>
                      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.tone}`}>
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

      {/* PROFILE TAB */}
      {tab === 'profile' && (
        <Card className="max-w-xl p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-forest text-fresh-lime">
              <User className="h-6 w-6" />
            </div>
            <div>
              <p className="font-[var(--font-display)] text-base font-bold text-ink">{user?.name}</p>
              <p className="text-xs text-muted-ink">{user?.email}</p>
            </div>
          </div>

          <div className="space-y-4">
            <Input
              label="Full Name"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
            />
            <Input
              label="Avatar URL"
              value={profileAvatar}
              onChange={(e) => setProfileAvatar(e.target.value)}
              placeholder="https://example.com/photo.jpg"
            />
            <Button onClick={handleSaveProfile} isLoading={savingProfile}>
              Save Changes
            </Button>
          </div>
        </Card>
      )}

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
              <p className="mt-1 font-semibold text-ink">{selectedOrder.deliveryAddress?.fullName}</p>
              <p className="text-xs text-muted-ink">{selectedOrder.deliveryAddress?.phone}</p>
              <p className="text-xs text-muted-ink">
                {selectedOrder.deliveryAddress?.streetAddress}, {selectedOrder.deliveryAddress?.city}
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
