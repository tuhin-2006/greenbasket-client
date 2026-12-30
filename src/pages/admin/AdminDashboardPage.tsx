import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  Download,
  Eye,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  Store,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { ProfileManager } from '@/components/dashboard/ProfileManager';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Select,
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

const PIE_COLORS = ['#176b45', '#104a32', '#65a30d', '#b7791f', '#1d6fa5', '#c63d35'];

interface AdminOverview {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  monthlyRevenue: Array<{ _id: string; revenue: number; transactions: number }>;
  categoryDistribution: Array<{ name: string; value: number }>;
  orderStatusBreakdown: Array<{ name: string; value: number }>;
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    customerName: string;
    storeName: string;
    totalAmount: number;
    orderStatus: string;
    paymentStatus: string;
  }>;
}

interface ManagerRow {
  _id: string;
  name: string;
  email: string;
  status: 'active' | 'pending' | 'suspended';
  storeName?: string;
}

interface UserRow {
  _id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'pending' | 'suspended';
}

interface StoreRow {
  _id: string;
  name: string;
  address: string;
  contact: string;
  status: string;
  manager?: { _id?: string; name: string; email: string };
}

interface CategoryRow {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  isActive: boolean;
}

interface ProductRow {
  _id: string;
  name: string;
  categoryName: string;
  storeName: string;
  price: number;
  stock: number;
  isAvailable: boolean;
}

interface OrderItemRow {
  name: string;
  unit: string;
  quantity: number;
  lineTotal: number;
  image?: string;
}

interface AdminOrderRow {
  _id: string;
  orderNumber: string;
  customerName: string;
  storeName: string;
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: 'cod' | 'stripe';
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  items: OrderItemRow[];
  deliveryAddress?: {
    fullName: string;
    phone: string;
    streetAddress: string;
    city: string;
    notes?: string;
  };
}

interface OrdersSummary {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders?: number;
  processingOrders?: number;
  readyOrders?: number;
  outForDeliveryOrders?: number;
  inProgressOrders?: number;
  deliveredOrders: number;
  cancelledOrders: number;
  filteredCount?: number;
  filteredRevenue?: number;
}

interface StoreOption {
  _id: string;
  name: string;
}

interface TransactionOrderRef {
  _id: string;
  storeName?: string;
  orderStatus?: string;
  paymentStatus?: string;
  subtotal?: number;
  discount?: number;
  deliveryCharge?: number;
  totalAmount?: number;
  items?: OrderItemRow[];
  deliveryAddress?: {
    fullName: string;
    phone: string;
    streetAddress: string;
    city: string;
    notes?: string;
  };
}

interface TransactionRow {
  _id: string;
  transactionId: string;
  stripeSessionId?: string;
  paymentIntentId?: string;
  orderNumber: string;
  customerName: string;
  method: 'cod' | 'stripe';
  amount: number;
  currency?: string;
  status: string;
  paidAt?: string | null;
  createdAt: string;
  order?: TransactionOrderRef | string;
}

interface TransactionsSummary {
  totalCount: number;
  paidAmount: number;
  paidCount: number;
  pendingCount: number;
  issueCount: number;
}

const ORDER_STATUS_OPTIONS = [
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Processing', value: 'processing' },
  { label: 'Ready for Delivery', value: 'ready_for_delivery' },
  { label: 'Out for Delivery', value: 'out_for_delivery' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
];

function formatShortId(id: string): string {
  if (!id || id.length <= 20) return id;
  return `${id.slice(0, 11)}…${id.slice(-6)}`;
}

function getOrderBadgeVariant(status: string): 'success' | 'danger' | 'warning' | 'info' {
  if (status === 'delivered' || status === 'paid') return 'success';
  if (status === 'cancelled' || status === 'failed' || status === 'refunded') return 'danger';
  if (status === 'pending' || status === 'unpaid') return 'warning';
  return 'info';
}

interface CouponRow {
  _id: string;
  code: string;
  description?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number | null;
  expiresAt: string;
  usageLimit?: number | null;
  usedCount: number;
  isActive: boolean;
}

export default function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'overview';
  const queryClient = useQueryClient();

  // Tab-scoped filter/pagination state (automatically reset when switching tabs)
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [storeFilter, setStoreFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  // Order & Transaction detail modals + copy state
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(null);
  const [selectedTxn, setSelectedTxn] = useState<TransactionRow | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Confirm delete modal
  const [pendingDelete, setPendingDelete] = useState<{
    type: 'store' | 'category' | 'product' | 'coupon';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setSearch('');
    setStatusFilter('');
    setRoleFilter('');
    setMethodFilter('');
    setPaymentStatusFilter('');
    setStoreFilter('');
    setDateFrom('');
    setDateTo('');
    setSortBy('newest');
    setPage(1);
  }, [tab]);

  // Store modal (shared for create & edit/reassign manager)
  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [editingStoreId, setEditingStoreId] = useState<string | null>(null);
  const [newStore, setNewStore] = useState({ name: '', managerId: '', address: '', contact: '' });

  // Category modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCat, setNewCat] = useState({ name: '', image: '', description: '' });

  // Coupon modal (shared for create & edit)
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [editingCouponId, setEditingCouponId] = useState<string | null>(null);
  const [savingCoupon, setSavingCoupon] = useState(false);
  const getDefaultCouponForm = () => ({
    code: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: '10',
    minOrderAmount: '0',
    maxDiscountAmount: '',
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    usageLimit: '',
  });
  const [newCoupon, setNewCoupon] = useState(getDefaultCouponForm);

  const overviewQuery = useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: async () => (await api.get<{ data: AdminOverview }>('/admin/overview')).data.data,
    retry: 0,
  });

  const managersQuery = useQuery({
    queryKey: ['admin', 'managers', search, statusFilter],
    queryFn: async () =>
      (
        await api.get<{ data: ManagerRow[] }>('/admin/managers', {
          params: { search: search || undefined, status: statusFilter || undefined },
        })
      ).data.data,
    enabled: tab === 'managers',
    retry: 0,
  });

  // Unfiltered manager list for the Create Store modal dropdown
  const allManagersQuery = useQuery({
    queryKey: ['admin', 'managers', 'all-for-store'],
    queryFn: async () => (await api.get<{ data: ManagerRow[] }>('/admin/managers')).data.data,
    enabled: tab === 'stores' || storeModalOpen,
    retry: 0,
  });

  const usersQuery = useQuery({
    queryKey: ['admin', 'users', search, roleFilter, statusFilter],
    queryFn: async () =>
      (
        await api.get<{ data: UserRow[] }>('/admin/users', {
          params: {
            search: search || undefined,
            role: roleFilter || undefined,
            status: statusFilter || undefined,
          },
        })
      ).data.data,
    enabled: tab === 'users',
    retry: 0,
  });

  const storesQuery = useQuery({
    queryKey: ['admin', 'stores'],
    queryFn: async () => (await api.get<{ data: StoreRow[] }>('/admin/stores')).data.data,
    enabled: tab === 'stores',
    retry: 0,
  });

  const categoriesQuery = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () => (await api.get<{ data: CategoryRow[] }>('/categories/all')).data.data,
    enabled: tab === 'categories',
    retry: 0,
  });

  const productsQuery = useQuery({
    queryKey: ['admin', 'products', search, page],
    queryFn: async () =>
      (
        await api.get<{ data: ProductRow[]; pagination: { page: number; totalPages: number } }>(
          '/admin/products',
          {
            params: { search: search || undefined, page, limit: 10 },
          },
        )
      ).data,
    enabled: tab === 'products',
    retry: 0,
  });

  const ordersQuery = useQuery({
    queryKey: [
      'admin',
      'orders',
      search,
      statusFilter,
      paymentStatusFilter,
      methodFilter,
      storeFilter,
      dateFrom,
      dateTo,
      sortBy,
      page,
    ],
    queryFn: async () =>
      (
        await api.get<{
          data: AdminOrderRow[];
          stores: StoreOption[];
          summary: OrdersSummary;
          pagination: { total: number; page: number; totalPages: number };
        }>('/admin/orders', {
          params: {
            search: search || undefined,
            status: statusFilter || undefined,
            paymentStatus: paymentStatusFilter || undefined,
            paymentMethod: methodFilter || undefined,
            store: storeFilter || undefined,
            dateFrom: dateFrom || undefined,
            dateTo: dateTo || undefined,
            sort: sortBy !== 'newest' ? sortBy : undefined,
            page,
            limit: 10,
          },
        })
      ).data,
    enabled: tab === 'orders',
    retry: 0,
  });

  const txnQuery = useQuery({
    queryKey: ['admin', 'transactions', search, statusFilter, methodFilter, page],
    queryFn: async () =>
      (
        await api.get<{
          data: TransactionRow[];
          summary: TransactionsSummary;
          pagination: { total: number; page: number; totalPages: number };
        }>('/admin/transactions', {
          params: {
            search: search || undefined,
            status: statusFilter || undefined,
            method: methodFilter || undefined,
            page,
            limit: 10,
          },
        })
      ).data,
    enabled: tab === 'transactions',
    retry: 0,
  });

  const couponsQuery = useQuery({
    queryKey: ['admin', 'coupons'],
    queryFn: async () => (await api.get<{ data: CouponRow[] }>('/coupons')).data.data,
    enabled: tab === 'coupons',
    retry: 0,
  });

  const handleManagerStatus = async (id: string, status: 'active' | 'suspended') => {
    try {
      await api.patch(`/admin/managers/${id}/status`, { status });
      notify.success('Updated', `Manager account marked ${status}.`);
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    } catch (err) {
      notify.error('Failed', getApiErrorMessage(err));
    }
  };

  const handleUserStatus = async (id: string, status: 'active' | 'suspended') => {
    try {
      await api.patch(`/admin/users/${id}/status`, { status });
      notify.success('Updated', `User account marked ${status}.`);
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    } catch (err) {
      notify.error('Failed', getApiErrorMessage(err));
    }
  };

  const openCreateStoreModal = () => {
    setEditingStoreId(null);
    setNewStore({ name: '', managerId: '', address: '', contact: '' });
    setStoreModalOpen(true);
  };

  const openEditStoreModal = (s: StoreRow) => {
    setEditingStoreId(s._id);
    setNewStore({
      name: s.name,
      managerId: s.manager?._id || '',
      address: s.address,
      contact: s.contact || '',
    });
    setStoreModalOpen(true);
  };

  const handleSaveStore = async () => {
    try {
      if (editingStoreId) {
        await api.patch(`/admin/stores/${editingStoreId}`, {
          name: newStore.name,
          managerId: newStore.managerId || undefined,
          address: newStore.address,
          contact: newStore.contact,
        });
        notify.success('Store updated', `${newStore.name} details and manager saved.`);
      } else {
        await api.post('/admin/stores', newStore);
        notify.success('Store created', `${newStore.name} is now active.`);
      }
      setStoreModalOpen(false);
      setEditingStoreId(null);
      setNewStore({ name: '', managerId: '', address: '', contact: '' });
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    } catch (err) {
      notify.error(editingStoreId ? 'Update failed' : 'Create failed', getApiErrorMessage(err));
    }
  };

  const handleToggleCategory = async (id: string, isActive: boolean) => {
    try {
      await api.patch(`/categories/${id}`, { isActive });
      notify.success('Category updated');
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    } catch (err) {
      notify.error('Update failed', getApiErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      if (pendingDelete.type === 'store') {
        await api.delete(`/admin/stores/${pendingDelete.id}`);
        notify.success('Store removed');
        queryClient.invalidateQueries({ queryKey: ['admin'] });
      } else if (pendingDelete.type === 'category') {
        await api.delete(`/categories/${pendingDelete.id}`);
        notify.success('Category deleted');
        queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
        queryClient.invalidateQueries({ queryKey: ['categories'] });
      } else if (pendingDelete.type === 'product') {
        await api.delete(`/products/${pendingDelete.id}`);
        notify.success('Product removed');
        queryClient.invalidateQueries({ queryKey: ['admin'] });
      } else if (pendingDelete.type === 'coupon') {
        await api.delete(`/coupons/${pendingDelete.id}`);
        notify.success('Coupon deleted');
        queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      }
      setPendingDelete(null);
    } catch (err) {
      notify.error('Delete failed', getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteStore = (id: string, name: string) =>
    setPendingDelete({ type: 'store', id, label: `store "${name}"` });

  const handleCreateCategory = async () => {
    try {
      await api.post('/categories', newCat);
      notify.success('Category added', `${newCat.name} created.`);
      setCatModalOpen(false);
      setNewCat({ name: '', image: '', description: '' });
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    } catch (err) {
      notify.error('Failed', getApiErrorMessage(err));
    }
  };

  const handleDeleteCategory = (id: string, name: string) =>
    setPendingDelete({ type: 'category', id, label: `category "${name}"` });

  const handleDeleteProduct = (id: string, name: string) =>
    setPendingDelete({ type: 'product', id, label: `product "${name}"` });

  const openCreateCouponModal = () => {
    setEditingCouponId(null);
    setNewCoupon(getDefaultCouponForm());
    setCouponModalOpen(true);
  };

  const openEditCouponModal = (cp: CouponRow) => {
    setEditingCouponId(cp._id);
    setNewCoupon({
      code: cp.code,
      description: cp.description || '',
      discountType: cp.discountType,
      discountValue: String(cp.discountValue),
      minOrderAmount: String(cp.minOrderAmount ?? 0),
      maxDiscountAmount: cp.maxDiscountAmount != null ? String(cp.maxDiscountAmount) : '',
      expiresAt: cp.expiresAt ? new Date(cp.expiresAt).toISOString().slice(0, 10) : '',
      usageLimit: cp.usageLimit != null ? String(cp.usageLimit) : '',
    });
    setCouponModalOpen(true);
  };

  const closeCouponModal = () => {
    if (savingCoupon) return;
    setCouponModalOpen(false);
    setEditingCouponId(null);
    setNewCoupon(getDefaultCouponForm());
  };

  const handleSaveCoupon = async () => {
    setSavingCoupon(true);
    try {
      const payload = {
        code: newCoupon.code.trim().toUpperCase(),
        description: newCoupon.description.trim(),
        discountType: newCoupon.discountType,
        discountValue: Number(newCoupon.discountValue),
        minOrderAmount: Number(newCoupon.minOrderAmount) || 0,
        maxDiscountAmount: newCoupon.maxDiscountAmount ? Number(newCoupon.maxDiscountAmount) : null,
        expiresAt: new Date(`${newCoupon.expiresAt}T23:59:59.999Z`).toISOString(),
        usageLimit: newCoupon.usageLimit ? Number(newCoupon.usageLimit) : null,
      };
      if (editingCouponId) {
        await api.patch(`/coupons/${editingCouponId}`, payload);
        notify.success('Coupon updated', `${payload.code} changes have been saved.`);
      } else {
        await api.post('/coupons', payload);
        notify.success('Coupon created', `${payload.code} is now active.`);
      }
      setCouponModalOpen(false);
      setEditingCouponId(null);
      setNewCoupon(getDefaultCouponForm());
      queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
    } catch (err) {
      notify.error(
        editingCouponId ? 'Update coupon failed' : 'Create coupon failed',
        getApiErrorMessage(err),
      );
    } finally {
      setSavingCoupon(false);
    }
  };

  const handleToggleCoupon = async (id: string, isActive: boolean) => {
    try {
      await api.patch(`/coupons/${id}`, { isActive });
      notify.success('Coupon updated');
      queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
    } catch (err) {
      notify.error('Update failed', getApiErrorMessage(err));
    }
  };

  const handleDeleteCoupon = (id: string, code: string) =>
    setPendingDelete({ type: 'coupon', id, label: `coupon "${code}"` });

  const handleCopyText = async (text: string, label = 'Transaction ID') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(text);
      notify.success('Copied', `${label} copied to clipboard.`);
      setTimeout(() => setCopiedId((prev) => (prev === text ? null : prev)), 1800);
    } catch {
      notify.error('Copy failed', 'Could not access clipboard.');
    }
  };

  const applyDatePreset = (preset: 'today' | '7d' | '30d' | 'month') => {
    const now = new Date();
    const toStr = now.toISOString().slice(0, 10);
    let from = new Date(now);
    if (preset === '7d') from.setDate(now.getDate() - 6);
    else if (preset === '30d') from.setDate(now.getDate() - 29);
    else if (preset === 'month') from = new Date(now.getFullYear(), now.getMonth(), 1);
    setDateFrom(from.toISOString().slice(0, 10));
    setDateTo(toStr);
    setPage(1);
  };

  const resetOrderFilters = () => {
    setSearch('');
    setStatusFilter('');
    setPaymentStatusFilter('');
    setMethodFilter('');
    setStoreFilter('');
    setDateFrom('');
    setDateTo('');
    setSortBy('newest');
    setPage(1);
  };

  const handleExportOrdersCsv = () => {
    const rows = ordersQuery.data?.data || [];
    if (!rows.length) {
      notify.info('Nothing to export', 'No orders match the current filters.');
      return;
    }
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = [
      'Order Number',
      'Date',
      'Customer',
      'Phone',
      'Store',
      'Items',
      'Subtotal',
      'Discount',
      'Delivery',
      'Total',
      'Payment Method',
      'Payment Status',
      'Order Status',
    ];
    const lines = rows.map((o) =>
      [
        o.orderNumber,
        new Date(o.createdAt).toLocaleString(),
        o.customerName,
        o.deliveryAddress?.phone || '',
        o.storeName,
        o.items?.map((i) => `${i.quantity}x ${i.name}`).join('; ') || '',
        o.subtotal.toFixed(2),
        o.discount.toFixed(2),
        o.deliveryCharge.toFixed(2),
        o.totalAmount.toFixed(2),
        o.paymentMethod.toUpperCase(),
        o.paymentStatus,
        o.orderStatus,
      ]
        .map(esc)
        .join(','),
    );
    const blob = new Blob([[header.join(','), ...lines].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `greenbasket-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify.success('Exported CSV', `Downloaded ${rows.length} order(s).`);
  };

  const handleAdminOrderStatus = async (orderId: string, orderStatus: string) => {
    setUpdatingOrderId(orderId);
    try {
      await api.patch(`/orders/${orderId}/status`, { orderStatus });
      notify.success('Order updated', `Status changed to ${orderStatus.replace(/_/g, ' ')}.`);
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      setSelectedOrder((prev) => (prev && prev._id === orderId ? { ...prev, orderStatus } : prev));
    } catch (err) {
      notify.error('Status update failed', getApiErrorMessage(err));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const ov = overviewQuery.data;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Admin Dashboard', onClick: () => setSearchParams({}) },
            { label: tab === 'overview' ? 'Overview' : tab },
          ]}
        />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold capitalize text-deep-green sm:text-3xl">
              {tab === 'overview' ? 'Platform Overview' : `Manage ${tab}`}
            </h1>
            <p className="mt-1 text-sm text-muted-ink">
              Real-time MongoDB analytics, stores, users, catalog, and verified transactions.
            </p>
          </div>
          {tab === 'stores' && (
            <Button
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={openCreateStoreModal}
            >
              Create Store
            </Button>
          )}
          {tab === 'categories' && (
            <Button
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setCatModalOpen(true)}
            >
              Add Category
            </Button>
          )}
          {tab === 'coupons' && (
            <Button
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={openCreateCouponModal}
            >
              Create Coupon
            </Button>
          )}
        </div>
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <>
          {overviewQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <StatCardSkeleton key={i} />
              ))}
            </div>
          ) : overviewQuery.isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="Unable to load platform metrics"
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
                    label: 'Total Customers',
                    value: ov?.totalCustomers ?? 0,
                    icon: <Users className="h-4.5 w-4.5" />,
                    cls: 'bg-forest-50 text-forest',
                  },
                  {
                    label: 'Store Managers',
                    value: ov?.totalStoreManagers ?? 0,
                    icon: <UserCheck className="h-4.5 w-4.5" />,
                    cls: 'bg-forest-100 text-deep-green',
                  },
                  {
                    label: 'Total Stores',
                    value: ov?.totalStores ?? 0,
                    icon: <Store className="h-4.5 w-4.5" />,
                    cls: 'bg-info-soft text-info',
                  },
                  {
                    label: 'Total Products',
                    value: ov?.totalProducts ?? 0,
                    icon: <Package className="h-4.5 w-4.5" />,
                    cls: 'bg-forest-50 text-forest',
                  },
                  {
                    label: 'Total Orders',
                    value: ov?.totalOrders ?? 0,
                    icon: <Package className="h-4.5 w-4.5" />,
                    cls: 'bg-forest-50 text-forest',
                  },
                  {
                    label: 'Pending Orders',
                    value: ov?.pendingOrders ?? 0,
                    icon: <Clock className="h-4.5 w-4.5" />,
                    cls: 'bg-warning-soft text-warning',
                  },
                  {
                    label: 'Delivered Orders',
                    value: ov?.deliveredOrders ?? 0,
                    icon: <CheckCircle2 className="h-4.5 w-4.5" />,
                    cls: 'bg-forest-100 text-deep-green',
                  },
                  {
                    label: 'Total Revenue',
                    value: `$${(ov?.totalRevenue ?? 0).toFixed(2)}`,
                    icon: <DollarSign className="h-4.5 w-4.5" />,
                    cls: 'bg-lime-soft text-deep-green',
                  },
                ].map((s) => (
                  <Card
                    key={s.label}
                    className="group relative overflow-hidden bg-gradient-to-b from-white to-warm-cream/60 p-5 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:ring-forest-200 hover:shadow-[var(--shadow-hover)]"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-forest via-fresh-lime to-forest opacity-0 transition-opacity group-hover:opacity-100"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-ink">{s.label}</span>
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-xl ${s.cls}`}
                      >
                        {s.icon}
                      </span>
                    </div>
                    <p className="mt-3 font-[var(--font-display)] text-2xl font-extrabold text-ink">
                      {s.value}
                    </p>
                  </Card>
                ))}
              </div>

              {(() => {
                // Build continuous 6-month revenue series so single-month data renders a proper area curve
                const monthNames = [
                  'Jan',
                  'Feb',
                  'Mar',
                  'Apr',
                  'May',
                  'Jun',
                  'Jul',
                  'Aug',
                  'Sep',
                  'Oct',
                  'Nov',
                  'Dec',
                ];
                const revMap = new Map(
                  (ov?.monthlyRevenue || []).map((m) => [m._id, m]),
                );
                const now = new Date();
                const revenueSeries = Array.from({ length: 6 }, (_, i) => {
                  const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
                  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                  const found = revMap.get(key);
                  return {
                    key,
                    label: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
                    revenue: Number((found?.revenue || 0).toFixed(2)),
                    transactions: found?.transactions || 0,
                  };
                });

                const categoryData = ov?.categoryDistribution || [];
                const totalCatProducts = categoryData.reduce((sum, c) => sum + c.value, 0);

                const statusColors: Record<string, string> = {
                  pending: '#b7791f',
                  confirmed: '#1d6fa5',
                  processing: '#0f766e',
                  ready_for_delivery: '#4f46e5',
                  out_for_delivery: '#176b45',
                  delivered: '#104a32',
                  cancelled: '#c63d35',
                };
                const orderBreakdown = (ov?.orderStatusBreakdown || []).map((item) => ({
                  ...item,
                  label: item.name
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, (ch) => ch.toUpperCase()),
                  fill: statusColors[item.name] || '#104a32',
                }));

                return (
                  <>
                    <div className="grid gap-5 lg:grid-cols-12">
                      {/* Revenue Overview */}
                      <Card className="p-5 shadow-[var(--shadow-card)] lg:col-span-7">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h2 className="font-[var(--font-display)] text-base font-bold text-ink">
                              Revenue Overview
                            </h2>
                            <p className="text-xs text-muted-ink">
                              Paid marketplace revenue (last 6 months)
                            </p>
                          </div>
                          <span className="rounded-full bg-forest-50 px-3 py-1 font-[var(--font-display)] text-xs font-extrabold text-deep-green">
                            ${(ov?.totalRevenue ?? 0).toFixed(2)} Total
                          </span>
                        </div>
                        <div className="mt-4 h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                              data={revenueSeries}
                              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                            >
                              <defs>
                                <linearGradient id="gbRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#176b45" stopOpacity={0.32} />
                                  <stop offset="95%" stopColor="#b8e986" stopOpacity={0.04} />
                                </linearGradient>
                              </defs>
                              <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="#eceee9"
                              />
                              <XAxis
                                dataKey="label"
                                axisLine={false}
                                tickLine={false}
                                fontSize={11}
                                tick={{ fill: '#647067' }}
                              />
                              <YAxis
                                axisLine={false}
                                tickLine={false}
                                fontSize={11}
                                width={48}
                                tick={{ fill: '#647067' }}
                                tickFormatter={(v) => `$${v}`}
                              />
                              <Tooltip
                                cursor={{ stroke: '#176b45', strokeDasharray: '3 3', opacity: 0.4 }}
                                content={({ active, payload }) => {
                                  if (!active || !payload?.length) return null;
                                  const row = payload[0].payload as (typeof revenueSeries)[0];
                                  return (
                                    <div className="rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-xs shadow-lg">
                                      <p className="font-bold text-ink">{row.label}</p>
                                      <p className="mt-1 font-[var(--font-display)] text-sm font-extrabold text-deep-green">
                                        ${row.revenue.toFixed(2)}
                                      </p>
                                      <p className="text-[11px] text-muted-ink">
                                        {row.transactions} paid transaction
                                        {row.transactions === 1 ? '' : 's'}
                                      </p>
                                    </div>
                                  );
                                }}
                              />
                              <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="#176b45"
                                strokeWidth={2.5}
                                fill="url(#gbRevenueGrad)"
                                activeDot={{ r: 5, fill: '#176b45', stroke: '#fff', strokeWidth: 2 }}
                                dot={{ r: 3.5, fill: '#fff', stroke: '#176b45', strokeWidth: 2 }}
                              />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </Card>

                      {/* Category Distribution */}
                      <Card className="p-5 shadow-[var(--shadow-card)] lg:col-span-5">
                        <div>
                          <h2 className="font-[var(--font-display)] text-base font-bold text-ink">
                            Category Distribution
                          </h2>
                          <p className="text-xs text-muted-ink">Products across store categories</p>
                        </div>
                        {categoryData.length === 0 ? (
                          <div className="mt-4 flex h-64 items-center justify-center rounded-xl border border-dashed border-border-subtle bg-warm-cream/60 text-xs text-muted-ink">
                            No categorized products yet.
                          </div>
                        ) : (
                          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
                            <div className="relative h-52 w-52 shrink-0">
                              <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                  <Pie
                                    data={categoryData}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={56}
                                    outerRadius={84}
                                    paddingAngle={3}
                                    cornerRadius={4}
                                  >
                                    {categoryData.map((_, idx) => (
                                      <Cell
                                        key={idx}
                                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                                      />
                                    ))}
                                  </Pie>
                                  <Tooltip
                                    content={({ active, payload }) => {
                                      if (!active || !payload?.length) return null;
                                      const row = payload[0].payload as {
                                        name: string;
                                        value: number;
                                      };
                                      const pct =
                                        totalCatProducts > 0
                                          ? Math.round((row.value / totalCatProducts) * 100)
                                          : 0;
                                      return (
                                        <div className="rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs shadow-lg">
                                          <p className="font-bold text-ink">{row.name}</p>
                                          <p className="text-muted-ink">
                                            {row.value} product{row.value === 1 ? '' : 's'} ({pct}%)
                                          </p>
                                        </div>
                                      );
                                    }}
                                  />
                                </PieChart>
                              </ResponsiveContainer>
                              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                                <span className="font-[var(--font-display)] text-2xl font-extrabold text-deep-green">
                                  {totalCatProducts}
                                </span>
                                <span className="text-[11px] font-medium text-muted-ink">
                                  Products
                                </span>
                              </div>
                            </div>

                            <ul className="w-full min-w-0 flex-1 space-y-2 text-xs">
                              {categoryData.map((c, idx) => {
                                const pct =
                                  totalCatProducts > 0
                                    ? Math.round((c.value / totalCatProducts) * 100)
                                    : 0;
                                return (
                                  <li
                                    key={c.name}
                                    className="flex items-center justify-between gap-2 rounded-lg bg-warm-cream/60 px-2.5 py-1.5"
                                  >
                                    <span className="flex min-w-0 items-center gap-2">
                                      <span
                                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                                        style={{
                                          backgroundColor: PIE_COLORS[idx % PIE_COLORS.length],
                                        }}
                                      />
                                      <span className="truncate font-medium text-ink">{c.name}</span>
                                    </span>
                                    <span className="shrink-0 font-semibold text-deep-green">
                                      {c.value}{' '}
                                      <span className="font-normal text-muted-ink">({pct}%)</span>
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        )}
                      </Card>
                    </div>

                    <div className="grid gap-5 lg:grid-cols-12">
                      {/* Order Statistics */}
                      <Card className="p-5 shadow-[var(--shadow-card)] lg:col-span-5">
                        <div>
                          <h2 className="font-[var(--font-display)] text-base font-bold text-ink">
                            Order Statistics
                          </h2>
                          <p className="text-xs text-muted-ink">Breakdown by fulfillment stage</p>
                        </div>
                        {orderBreakdown.length === 0 ? (
                          <div className="mt-4 flex h-56 items-center justify-center rounded-xl border border-dashed border-border-subtle bg-warm-cream/60 text-xs text-muted-ink">
                            No orders placed yet.
                          </div>
                        ) : (
                          <div className="mt-4 h-56">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={orderBreakdown}
                                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                              >
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  vertical={false}
                                  stroke="#eceee9"
                                />
                                <XAxis
                                  dataKey="label"
                                  axisLine={false}
                                  tickLine={false}
                                  fontSize={11}
                                  tick={{ fill: '#647067' }}
                                />
                                <YAxis
                                  allowDecimals={false}
                                  axisLine={false}
                                  tickLine={false}
                                  fontSize={11}
                                  tick={{ fill: '#647067' }}
                                />
                                <Tooltip
                                  cursor={{ fill: 'rgba(23, 107, 69, 0.06)', radius: 8 }}
                                  content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null;
                                    const row = payload[0].payload as (typeof orderBreakdown)[0];
                                    return (
                                      <div className="rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs shadow-lg">
                                        <p className="font-bold text-ink">{row.label}</p>
                                        <p className="mt-0.5 font-semibold text-deep-green">
                                          {row.value} order{row.value === 1 ? '' : 's'}
                                        </p>
                                      </div>
                                    );
                                  }}
                                />
                                <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={48}>
                                  {orderBreakdown.map((entry) => (
                                    <Cell key={entry.name} fill={entry.fill} />
                                  ))}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </Card>

                      {/* Recent Sales */}
                      <div className="lg:col-span-7">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <div>
                            <h2 className="font-[var(--font-display)] text-base font-bold text-ink">
                              Recent Sales
                            </h2>
                            <p className="text-xs text-muted-ink">Latest marketplace orders</p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs"
                            onClick={() => setSearchParams({ tab: 'orders' })}
                          >
                            View all orders
                          </Button>
                        </div>
                        {!ov?.recentOrders?.length ? (
                          <EmptyState
                            title="No recent orders"
                            description="Recent marketplace orders will appear here."
                          />
                        ) : (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Order &amp; Store</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {ov.recentOrders.map((o) => (
                                <TableRow key={o._id}>
                                  <TableCell>
                                    <p className="font-mono text-xs font-bold text-deep-green">
                                      {o.orderNumber}
                                    </p>
                                    <p className="text-[11px] text-muted-ink">{o.storeName}</p>
                                  </TableCell>
                                  <TableCell className="font-medium text-ink">
                                    {o.customerName}
                                  </TableCell>
                                  <TableCell>
                                    <p className="font-bold text-deep-green">
                                      ${o.totalAmount.toFixed(2)}
                                    </p>
                                    <span className="text-[10px] font-semibold uppercase text-muted-ink">
                                      {o.paymentStatus}
                                    </span>
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant={getOrderBadgeVariant(o.orderStatus)}>
                                      {o.orderStatus.replace(/_/g, ' ')}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                      </div>
                    </div>
                  </>
                );
              })()}
            </>
          )}
        </>
      )}

      {/* STORE MANAGERS */}
      {tab === 'managers' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Search managers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
            <div className="sm:w-48">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { label: 'All Statuses', value: '' },
                  { label: 'Pending', value: 'pending' },
                  { label: 'Active', value: 'active' },
                  { label: 'Suspended', value: 'suspended' },
                ]}
              />
            </div>
          </div>
          {managersQuery.isLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : managersQuery.isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="Unable to load store managers"
              description={getApiErrorMessage(managersQuery.error)}
              action={
                <Button variant="outline" size="sm" onClick={() => managersQuery.refetch()}>
                  Retry
                </Button>
              }
            />
          ) : !managersQuery.data?.length ? (
            <EmptyState
              title="No store managers found"
              description="Registered Store Managers will appear here for approval."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Store</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {managersQuery.data.map((m) => (
                  <TableRow key={m._id}>
                    <TableCell className="font-semibold">{m.name}</TableCell>
                    <TableCell>{m.email}</TableCell>
                    <TableCell>{m.storeName || '—'}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          m.status === 'active'
                            ? 'success'
                            : m.status === 'pending'
                              ? 'warning'
                              : 'danger'
                        }
                      >
                        {m.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {m.status === 'active' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleManagerStatus(m._id, 'suspended')}
                        >
                          Deactivate
                        </Button>
                      ) : (
                        <Button size="sm" onClick={() => handleManagerStatus(m._id, 'active')}>
                          {m.status === 'pending' ? 'Approve' : 'Activate'}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      )}

      {/* STORES */}
      {tab === 'stores' &&
        (storesQuery.isLoading ? (
          <TableSkeleton rows={4} cols={5} />
        ) : storesQuery.isError ? (
          <EmptyState
            icon={<RefreshCw className="h-6 w-6" />}
            title="Unable to load stores"
            description={getApiErrorMessage(storesQuery.error)}
            action={
              <Button variant="outline" size="sm" onClick={() => storesQuery.refetch()}>
                Retry
              </Button>
            }
          />
        ) : !storesQuery.data?.length ? (
          <EmptyState
            title="No stores yet"
            description="Create a store and assign a Store Manager."
            action={<Button onClick={openCreateStoreModal}>Create Store</Button>}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Store Name</TableHead>
                <TableHead>Manager</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {storesQuery.data.map((s) => (
                <TableRow key={s._id}>
                  <TableCell className="font-semibold">{s.name}</TableCell>
                  <TableCell>{s.manager?.name || 'Unassigned'}</TableCell>
                  <TableCell className="text-xs text-muted-ink">{s.address}</TableCell>
                  <TableCell>
                    <Badge variant={s.status === 'active' ? 'success' : 'warning'}>
                      {s.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Pencil className="h-3.5 w-3.5" />}
                        onClick={() => openEditStoreModal(s)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-danger"
                        onClick={() => handleDeleteStore(s._id, s.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ))}

      {/* USERS */}
      {tab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
            <div className="sm:w-44">
              <Select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                options={[
                  { label: 'All Roles', value: '' },
                  { label: 'Customer', value: 'customer' },
                  { label: 'Manager', value: 'manager' },
                ]}
              />
            </div>
            <div className="sm:w-44">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { label: 'All Statuses', value: '' },
                  { label: 'Active', value: 'active' },
                  { label: 'Suspended', value: 'suspended' },
                ]}
              />
            </div>
          </div>
          {usersQuery.isLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : usersQuery.isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="Unable to load users"
              description={getApiErrorMessage(usersQuery.error)}
              action={
                <Button variant="outline" size="sm" onClick={() => usersQuery.refetch()}>
                  Retry
                </Button>
              }
            />
          ) : !usersQuery.data?.length ? (
            <EmptyState title="No users found" description="Try clearing your filters." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersQuery.data.map((u) => (
                  <TableRow key={u._id}>
                    <TableCell className="font-semibold">{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell className="capitalize">{u.role}</TableCell>
                    <TableCell>
                      <Badge variant={u.status === 'active' ? 'success' : 'danger'}>
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleUserStatus(u._id, u.status === 'active' ? 'suspended' : 'active')
                        }
                      >
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      )}

      {/* CATEGORIES */}
      {tab === 'categories' &&
        (categoriesQuery.isLoading ? (
          <TableSkeleton rows={5} cols={3} />
        ) : categoriesQuery.isError ? (
          <EmptyState
            icon={<RefreshCw className="h-6 w-6" />}
            title="Unable to load categories"
            description={getApiErrorMessage(categoriesQuery.error)}
            action={
              <Button variant="outline" size="sm" onClick={() => categoriesQuery.refetch()}>
                Retry
              </Button>
            }
          />
        ) : !categoriesQuery.data?.length ? (
          <EmptyState
            title="No categories yet"
            description="Add grocery categories to organize the shop."
            action={<Button onClick={() => setCatModalOpen(true)}>Add Category</Button>}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categoriesQuery.data.map((c) => (
                <TableRow key={c._id}>
                  <TableCell className="font-semibold">{c.name}</TableCell>
                  <TableCell className="font-mono text-xs">{c.slug}</TableCell>
                  <TableCell>
                    <Badge variant={c.isActive ? 'success' : 'warning'}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleCategory(c._id, !c.isActive)}
                      >
                        {c.isActive ? 'Disable' : 'Enable'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-danger"
                        onClick={() => handleDeleteCategory(c._id, c.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ))}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div className="space-y-4">
          <Input
            placeholder="Search all products..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            leftIcon={<Search className="h-4 w-4" />}
          />
          {productsQuery.isLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : productsQuery.isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="Unable to load products"
              description={getApiErrorMessage(productsQuery.error)}
              action={
                <Button variant="outline" size="sm" onClick={() => productsQuery.refetch()}>
                  Retry
                </Button>
              }
            />
          ) : !productsQuery.data?.data?.length ? (
            <EmptyState
              title="No products found"
              description="Products across all stores appear here."
            />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Store</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productsQuery.data.data.map((p) => (
                    <TableRow key={p._id}>
                      <TableCell className="font-semibold">{p.name}</TableCell>
                      <TableCell>{p.categoryName}</TableCell>
                      <TableCell>{p.storeName}</TableCell>
                      <TableCell>${p.price.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={p.stock > 0 ? 'success' : 'danger'}>{p.stock}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-danger"
                          onClick={() => handleDeleteProduct(p._id, p.name)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Pagination
                currentPage={productsQuery.data.pagination.page}
                totalPages={productsQuery.data.pagination.totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      )}

      {/* COUPONS */}
      {tab === 'coupons' &&
        (couponsQuery.isLoading ? (
          <TableSkeleton rows={4} cols={7} />
        ) : couponsQuery.isError ? (
          <EmptyState
            icon={<RefreshCw className="h-6 w-6" />}
            title="Unable to load coupons"
            description={getApiErrorMessage(couponsQuery.error)}
            action={
              <Button variant="outline" size="sm" onClick={() => couponsQuery.refetch()}>
                Retry
              </Button>
            }
          />
        ) : !couponsQuery.data?.length ? (
          <EmptyState
            title="No discount coupons yet"
            description="Create promo codes that customers can apply during checkout."
            action={<Button onClick={openCreateCouponModal}>Create Coupon</Button>}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Min Order</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {couponsQuery.data.map((cp) => {
                const expired = new Date(cp.expiresAt).getTime() <= Date.now();
                return (
                  <TableRow key={cp._id}>
                    <TableCell className="font-mono text-xs font-bold text-deep-green">
                      {cp.code}
                    </TableCell>
                    <TableCell>
                      {cp.discountType === 'percentage'
                        ? `${cp.discountValue}%${cp.maxDiscountAmount ? ` (max $${cp.maxDiscountAmount})` : ''}`
                        : `$${cp.discountValue.toFixed(2)}`}
                    </TableCell>
                    <TableCell>${cp.minOrderAmount.toFixed(2)}</TableCell>
                    <TableCell>
                      {cp.usedCount} / {cp.usageLimit ?? '∞'}
                    </TableCell>
                    <TableCell className="text-xs text-muted-ink">
                      {new Date(cp.expiresAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant={expired ? 'danger' : cp.isActive ? 'success' : 'warning'}>
                        {expired ? 'Expired' : cp.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Pencil className="h-3.5 w-3.5" />}
                          onClick={() => openEditCouponModal(cp)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleCoupon(cp._id, !cp.isActive)}
                        >
                          {cp.isActive ? 'Disable' : 'Enable'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-danger"
                          onClick={() => handleDeleteCoupon(cp._id, cp.code)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ))}

      {/* ORDERS */}
      {tab === 'orders' && (() => {
        const os = ordersQuery.data?.summary;
        const storeOptions = (ordersQuery.data?.stores || []).map((st) => ({
          label: st.name,
          value: st.name,
        }));
        const hasActiveFilters = Boolean(
          search ||
            statusFilter ||
            paymentStatusFilter ||
            methodFilter ||
            storeFilter ||
            dateFrom ||
            dateTo ||
            sortBy !== 'newest',
        );
        const statusTabs = [
          { label: 'All Orders', value: '', count: os?.totalOrders ?? 0 },
          { label: 'Pending', value: 'pending', count: os?.pendingOrders ?? 0 },
          { label: 'Confirmed', value: 'confirmed', count: os?.confirmedOrders ?? 0 },
          { label: 'Processing', value: 'processing', count: os?.processingOrders ?? 0 },
          { label: 'Ready', value: 'ready_for_delivery', count: os?.readyOrders ?? 0 },
          {
            label: 'Out for Delivery',
            value: 'out_for_delivery',
            count: os?.outForDeliveryOrders ?? 0,
          },
          { label: 'Delivered', value: 'delivered', count: os?.deliveredOrders ?? 0 },
          { label: 'Cancelled', value: 'cancelled', count: os?.cancelledOrders ?? 0 },
        ];
        return (
          <div className="space-y-5">
            {/* Orders KPI Summary */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              {[
                {
                  label: 'Total Orders',
                  value: os?.totalOrders ?? 0,
                  icon: <ShoppingBag className="h-4 w-4" />,
                  cls: 'bg-forest-50 text-forest',
                },
                {
                  label: 'Pending',
                  value: os?.pendingOrders ?? 0,
                  icon: <Clock className="h-4 w-4" />,
                  cls: 'bg-warning-soft text-warning',
                },
                {
                  label: 'In Progress',
                  value: os?.inProgressOrders ?? 0,
                  icon: <Package className="h-4 w-4" />,
                  cls: 'bg-info-soft text-info',
                },
                {
                  label: 'Delivered',
                  value: os?.deliveredOrders ?? 0,
                  icon: <CheckCircle2 className="h-4 w-4" />,
                  cls: 'bg-forest-100 text-deep-green',
                },
                {
                  label: hasActiveFilters ? 'Filtered Value' : 'Order Value',
                  value: `$${(os?.filteredRevenue ?? 0).toFixed(2)}`,
                  icon: <DollarSign className="h-4 w-4" />,
                  cls: 'bg-lime-soft text-deep-green',
                },
              ].map((s) => (
                <Card
                  key={s.label}
                  className="flex items-center justify-between bg-gradient-to-b from-white to-warm-cream/60 p-4 shadow-[var(--shadow-card)]"
                >
                  <div>
                    <p className="text-[11px] font-medium text-muted-ink">{s.label}</p>
                    <p className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-ink">
                      {s.value}
                    </p>
                  </div>
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${s.cls}`}>
                    {s.icon}
                  </span>
                </Card>
              ))}
            </div>

            {/* Quick Status Tabs (E-commerce style) */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {statusTabs.map((t) => {
                  const active = statusFilter === t.value;
                  return (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => {
                        setStatusFilter(t.value);
                        setPage(1);
                      }}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-deep-green text-white shadow-sm'
                          : 'border border-border-subtle bg-white text-ink hover:border-forest-200 hover:bg-forest-50'
                      }`}
                    >
                      <span>{t.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          active ? 'bg-white/20 text-white' : 'bg-warm-cream text-muted-ink'
                        }`}
                      >
                        {t.count}
                      </span>
                    </button>
                  );
                })}
              </div>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Download className="h-3.5 w-3.5" />}
                onClick={handleExportOrdersCsv}
              >
                Export CSV
              </Button>
            </div>

            {/* Organized Filter Panel */}
            <Card className="space-y-3.5 bg-white p-4 shadow-[var(--shadow-card)]">
              <div className="grid gap-3 md:grid-cols-12">
                <div className="md:col-span-6">
                  <Input
                    placeholder="Search order #, customer name, phone, or store..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    leftIcon={<Search className="h-4 w-4" />}
                  />
                </div>
                <div className="md:col-span-3">
                  <Select
                    value={storeFilter}
                    onChange={(e) => {
                      setStoreFilter(e.target.value);
                      setPage(1);
                    }}
                    options={[{ label: 'All Stores', value: '' }, ...storeOptions]}
                  />
                </div>
                <div className="md:col-span-3">
                  <Select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setPage(1);
                    }}
                    options={[
                      { label: 'Sort: Newest First', value: 'newest' },
                      { label: 'Sort: Oldest First', value: 'oldest' },
                      { label: 'Sort: Highest Amount', value: 'amount_desc' },
                      { label: 'Sort: Lowest Amount', value: 'amount_asc' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-2">
                  <Select
                    label="Payment"
                    value={paymentStatusFilter}
                    onChange={(e) => {
                      setPaymentStatusFilter(e.target.value);
                      setPage(1);
                    }}
                    options={[
                      { label: 'All', value: '' },
                      { label: 'Paid', value: 'paid' },
                      { label: 'Unpaid', value: 'unpaid' },
                    ]}
                  />
                </div>
                <div className="lg:col-span-2">
                  <Select
                    label="Method"
                    value={methodFilter}
                    onChange={(e) => {
                      setMethodFilter(e.target.value);
                      setPage(1);
                    }}
                    options={[
                      { label: 'All Methods', value: '' },
                      { label: 'Stripe', value: 'stripe' },
                      { label: 'COD', value: 'cod' },
                    ]}
                  />
                </div>
                <div className="lg:col-span-3">
                  <Input
                    label="From Date"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => {
                      setDateFrom(e.target.value);
                      setPage(1);
                    }}
                  />
                </div>
                <div className="lg:col-span-3">
                  <Input
                    label="To Date"
                    type="date"
                    value={dateTo}
                    onChange={(e) => {
                      setDateTo(e.target.value);
                      setPage(1);
                    }}
                  />
                </div>
                <div className="flex lg:col-span-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!hasActiveFilters}
                    leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                    onClick={resetOrderFilters}
                    className="h-10 w-full"
                  >
                    Reset
                  </Button>
                </div>
              </div>

              {/* Date presets & active filter chips */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-medium text-muted-ink">Quick range:</span>
                  {[
                    { label: 'Today', key: 'today' as const },
                    { label: 'Last 7 Days', key: '7d' as const },
                    { label: 'Last 30 Days', key: '30d' as const },
                    { label: 'This Month', key: 'month' as const },
                  ].map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => applyDatePreset(preset.key)}
                      className="rounded-md border border-border-subtle bg-warm-cream px-2.5 py-1 text-[11px] font-semibold text-ink transition-colors hover:border-forest hover:bg-forest-50 hover:text-deep-green cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-muted-ink">
                  <span>
                    Showing <strong className="text-ink">{ordersQuery.data?.pagination?.total ?? 0}</strong>{' '}
                    order(s)
                  </span>
                  {storeFilter && (
                    <button
                      type="button"
                      onClick={() => setStoreFilter('')}
                      className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-deep-green cursor-pointer"
                    >
                      {storeFilter}
                      <X className="h-3 w-3" />
                    </button>
                  )}
                  {(dateFrom || dateTo) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDateFrom('');
                        setDateTo('');
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-deep-green cursor-pointer"
                    >
                      {dateFrom || '…'} → {dateTo || '…'}
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            </Card>

            {ordersQuery.isLoading ? (
              <TableSkeleton rows={5} cols={8} />
            ) : ordersQuery.isError ? (
              <EmptyState
                icon={<RefreshCw className="h-6 w-6" />}
                title="Unable to load orders"
                description={getApiErrorMessage(ordersQuery.error)}
                action={
                  <Button variant="outline" size="sm" onClick={() => ordersQuery.refetch()}>
                    Retry
                  </Button>
                }
              />
            ) : !ordersQuery.data?.data?.length ? (
              <EmptyState
                icon={<ShoppingBag className="h-6 w-6" />}
                title={hasActiveFilters ? 'No matching orders found' : 'No orders yet'}
                description={
                  hasActiveFilters
                    ? 'Try adjusting or clearing your store, date, or status filters.'
                    : 'Customer orders from all stores will appear here automatically.'
                }
                action={
                  hasActiveFilters ? (
                    <Button variant="outline" size="sm" onClick={resetOrderFilters}>
                      Clear All Filters
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Store</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Order Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ordersQuery.data.data.map((o) => {
                      const isTerminal = ['delivered', 'cancelled'].includes(o.orderStatus);
                      const totalItems = o.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
                      const firstItem = o.items?.[0]?.name || 'Grocery item';
                      const extraCount = (o.items?.length || 0) - 1;
                      return (
                        <TableRow key={o._id}>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <span className="font-mono text-xs font-bold text-deep-green">
                                {o.orderNumber}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyText(o.orderNumber, 'Order number')}
                                aria-label={`Copy ${o.orderNumber}`}
                                className="rounded p-1 text-muted-ink hover:bg-forest-50 hover:text-forest cursor-pointer"
                              >
                                {copiedId === o.orderNumber ? (
                                  <Check className="h-3 w-3 text-forest" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                            <p className="text-[11px] text-muted-ink">{totalItems} item(s)</p>
                          </TableCell>
                          <TableCell>
                            <p className="font-semibold text-ink">{o.customerName}</p>
                            {o.deliveryAddress?.phone && (
                              <p className="text-[11px] text-muted-ink">
                                {o.deliveryAddress.phone}
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2.5 py-1 text-[11px] font-semibold text-deep-green whitespace-nowrap">
                              <Store className="h-3 w-3 text-forest" />
                              {o.storeName}
                            </span>
                          </TableCell>
                          <TableCell className="max-w-[180px]">
                            <p className="truncate text-xs font-medium text-ink">{firstItem}</p>
                            {extraCount > 0 && (
                              <p className="text-[11px] text-muted-ink">
                                +{extraCount} more product{extraCount > 1 ? 's' : ''}
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            <p className="font-bold text-deep-green">${o.totalAmount.toFixed(2)}</p>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              <Badge variant={getOrderBadgeVariant(o.paymentStatus)}>
                                {o.paymentStatus}
                              </Badge>
                              <span className="text-[10px] font-bold uppercase text-muted-ink">
                                {o.paymentMethod}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {isTerminal ? (
                              <Badge variant={getOrderBadgeVariant(o.orderStatus)}>
                                {o.orderStatus.replace(/_/g, ' ')}
                              </Badge>
                            ) : (
                              <select
                                aria-label={`Update status for ${o.orderNumber}`}
                                disabled={updatingOrderId === o._id}
                                value={o.orderStatus}
                                onChange={(e) => handleAdminOrderStatus(o._id, e.target.value)}
                                className="h-8 rounded-lg border border-border-subtle bg-white px-2.5 text-xs font-semibold text-ink focus:border-forest focus:outline-none disabled:opacity-50"
                              >
                                {ORDER_STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-ink whitespace-nowrap">
                            <p>{new Date(o.createdAt).toLocaleDateString()}</p>
                            <p className="text-[11px]">
                              {new Date(o.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              leftIcon={<Eye className="h-3.5 w-3.5" />}
                              onClick={() => setSelectedOrder(o)}
                            >
                              Details
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                <Pagination
                  currentPage={ordersQuery.data.pagination.page}
                  totalPages={ordersQuery.data.pagination.totalPages}
                  onPageChange={setPage}
                />
              </>
            )}
          </div>
        );
      })()}

      {/* TRANSACTIONS */}
      {tab === 'transactions' && (
        <div className="space-y-5">
          {/* Transactions KPI Summary */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Collected Revenue',
                value: `$${(txnQuery.data?.summary?.paidAmount ?? 0).toFixed(2)}`,
                icon: <DollarSign className="h-4.5 w-4.5" />,
                cls: 'bg-lime-soft text-deep-green',
              },
              {
                label: 'Paid Transactions',
                value: txnQuery.data?.summary?.paidCount ?? 0,
                icon: <CheckCircle2 className="h-4.5 w-4.5" />,
                cls: 'bg-forest-100 text-deep-green',
              },
              {
                label: 'Pending Payments',
                value: txnQuery.data?.summary?.pendingCount ?? 0,
                icon: <Clock className="h-4.5 w-4.5" />,
                cls: 'bg-warning-soft text-warning',
              },
              {
                label: 'Failed / Cancelled',
                value: txnQuery.data?.summary?.issueCount ?? 0,
                icon: <XCircle className="h-4.5 w-4.5" />,
                cls: 'bg-danger-soft text-danger',
              },
            ].map((s) => (
              <Card
                key={s.label}
                className="flex items-center justify-between bg-gradient-to-b from-white to-warm-cream/60 p-4 shadow-[var(--shadow-card)]"
              >
                <div>
                  <p className="text-xs font-medium text-muted-ink">{s.label}</p>
                  <p className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-ink">
                    {s.value}
                  </p>
                </div>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.cls}`}>
                  {s.icon}
                </span>
              </Card>
            ))}
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Search transaction ID, order #, or customer..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              leftIcon={<Search className="h-4 w-4" />}
            />
            <div className="sm:w-48">
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { label: 'All Statuses', value: '' },
                  { label: 'Paid', value: 'paid' },
                  { label: 'Pending', value: 'pending' },
                  { label: 'Failed', value: 'failed' },
                  { label: 'Cancelled', value: 'cancelled' },
                  { label: 'Refunded', value: 'refunded' },
                ]}
              />
            </div>
            <div className="sm:w-44">
              <Select
                value={methodFilter}
                onChange={(e) => {
                  setMethodFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { label: 'All Methods', value: '' },
                  { label: 'Stripe Card', value: 'stripe' },
                  { label: 'Cash on Delivery', value: 'cod' },
                ]}
              />
            </div>
          </div>

          {txnQuery.isLoading ? (
            <TableSkeleton rows={5} cols={7} />
          ) : txnQuery.isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="Unable to load transactions"
              description={getApiErrorMessage(txnQuery.error)}
              action={
                <Button variant="outline" size="sm" onClick={() => txnQuery.refetch()}>
                  Retry
                </Button>
              }
            />
          ) : !txnQuery.data?.data?.length ? (
            <EmptyState
              icon={<CreditCard className="h-6 w-6" />}
              title="No payment transactions found"
              description="Verified Stripe and COD transactions will appear here."
            />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Order &amp; Store</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {txnQuery.data.data.map((t) => {
                    const linkedOrder =
                      t.order && typeof t.order === 'object' ? t.order : undefined;
                    return (
                      <TableRow key={t._id}>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <code
                              title={t.transactionId}
                              className="rounded-md bg-warm-cream px-2 py-1 font-mono text-xs text-ink"
                            >
                              {formatShortId(t.transactionId)}
                            </code>
                            <button
                              type="button"
                              onClick={() => handleCopyText(t.transactionId)}
                              aria-label="Copy transaction ID"
                              className="rounded-md p-1 text-muted-ink transition-colors hover:bg-forest-50 hover:text-forest cursor-pointer"
                            >
                              {copiedId === t.transactionId ? (
                                <Check className="h-3.5 w-3.5 text-forest" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-mono text-xs font-bold text-deep-green">
                            {t.orderNumber}
                          </p>
                          {linkedOrder?.storeName && (
                            <p className="text-[11px] text-muted-ink">{linkedOrder.storeName}</p>
                          )}
                        </TableCell>
                        <TableCell className="font-medium text-ink">{t.customerName}</TableCell>
                        <TableCell>
                          <Badge variant={t.method === 'stripe' ? 'info' : 'soft'}>
                            {t.method === 'stripe' ? 'Stripe' : 'COD'}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-bold text-deep-green">
                          ${t.amount.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getOrderBadgeVariant(t.status)}>{t.status}</Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-ink whitespace-nowrap">
                          <p>{new Date(t.paidAt || t.createdAt).toLocaleDateString()}</p>
                          <p className="text-[11px]">
                            {new Date(t.paidAt || t.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                            onClick={() => setSelectedTxn(t)}
                          >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <Pagination
                currentPage={txnQuery.data.pagination.page}
                totalPages={txnQuery.data.pagination.totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      )}

      {/* PROFILE */}
      {tab === 'profile' && <ProfileManager />}

      {/* Create / Edit Store Modal */}
      <Modal
        open={storeModalOpen}
        onClose={() => {
          setStoreModalOpen(false);
          setEditingStoreId(null);
        }}
        title={editingStoreId ? 'Edit Store & Manager' : 'Create Store'}
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setStoreModalOpen(false);
                setEditingStoreId(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveStore}>
              {editingStoreId ? 'Save Changes' : 'Create Store'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Store Name"
            value={newStore.name}
            onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
          />
          <Select
            label="Assign Manager"
            value={newStore.managerId}
            onChange={(e) => setNewStore({ ...newStore, managerId: e.target.value })}
            placeholder="Select manager..."
            options={(allManagersQuery.data || []).map((m) => ({
              label: `${m.name} (${m.email})`,
              value: m._id,
            }))}
          />
          <Input
            label="Address"
            value={newStore.address}
            onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
          />
          <Input
            label="Contact"
            value={newStore.contact}
            onChange={(e) => setNewStore({ ...newStore, contact: e.target.value })}
          />
        </div>
      </Modal>

      {/* Add Category Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Add Category"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCatModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateCategory}>Add Category</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Category Name"
            value={newCat.name}
            onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
          />
          <Input
            label="Image URL"
            value={newCat.image}
            onChange={(e) => setNewCat({ ...newCat, image: e.target.value })}
          />
          <Input
            label="Description"
            value={newCat.description}
            onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
          />
        </div>
      </Modal>

      {/* Create / Edit Coupon Modal */}
      <Modal
        open={couponModalOpen}
        onClose={closeCouponModal}
        title={editingCouponId ? 'Edit Discount Coupon' : 'Create Discount Coupon'}
        footer={
          <>
            <Button variant="ghost" disabled={savingCoupon} onClick={closeCouponModal}>
              Cancel
            </Button>
            <Button isLoading={savingCoupon} onClick={handleSaveCoupon}>
              {editingCouponId ? 'Save Changes' : 'Create Coupon'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Coupon Code"
            placeholder="e.g. FRESH15"
            value={newCoupon.code}
            onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
          />
          <Input
            label="Description (Optional)"
            placeholder="15% off fresh groceries"
            value={newCoupon.description}
            onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Discount Type"
              value={newCoupon.discountType}
              onChange={(e) =>
                setNewCoupon({
                  ...newCoupon,
                  discountType: e.target.value as 'percentage' | 'fixed',
                })
              }
              options={[
                { label: 'Percentage (%)', value: 'percentage' },
                { label: 'Fixed Amount ($)', value: 'fixed' },
              ]}
            />
            <Input
              label="Discount Value"
              type="number"
              step="0.01"
              value={newCoupon.discountValue}
              onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Min Order Amount ($)"
              type="number"
              step="0.01"
              value={newCoupon.minOrderAmount}
              onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })}
            />
            <Input
              label="Max Discount Cap ($)"
              type="number"
              step="0.01"
              placeholder="Optional"
              value={newCoupon.maxDiscountAmount}
              onChange={(e) => setNewCoupon({ ...newCoupon, maxDiscountAmount: e.target.value })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Expiration Date"
              type="date"
              value={newCoupon.expiresAt}
              onChange={(e) => setNewCoupon({ ...newCoupon, expiresAt: e.target.value })}
            />
            <Input
              label="Usage Limit"
              type="number"
              placeholder="Unlimited if empty"
              value={newCoupon.usageLimit}
              onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: e.target.value })}
            />
          </div>
        </div>
      </Modal>

      {/* Order Details Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : ''}
        description={
          selectedOrder
            ? `${selectedOrder.storeName} · Placed ${new Date(selectedOrder.createdAt).toLocaleString()}`
            : ''
        }
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={getOrderBadgeVariant(selectedOrder.orderStatus)}>
                {selectedOrder.orderStatus.replace(/_/g, ' ')}
              </Badge>
              <Badge variant={getOrderBadgeVariant(selectedOrder.paymentStatus)}>
                {selectedOrder.paymentStatus}
              </Badge>
              <Badge variant={selectedOrder.paymentMethod === 'stripe' ? 'info' : 'soft'}>
                {selectedOrder.paymentMethod === 'stripe' ? 'Stripe' : 'COD'}
              </Badge>
            </div>

            {selectedOrder.deliveryAddress && (
              <div className="rounded-[var(--radius-md)] bg-warm-cream p-3.5">
                <p className="text-xs font-bold uppercase text-muted-ink">Delivery Address</p>
                <p className="mt-1 font-semibold text-ink">
                  {selectedOrder.deliveryAddress.fullName}
                </p>
                <p className="text-xs text-muted-ink">{selectedOrder.deliveryAddress.phone}</p>
                <p className="text-xs text-muted-ink">
                  {selectedOrder.deliveryAddress.streetAddress},{' '}
                  {selectedOrder.deliveryAddress.city}
                </p>
                {selectedOrder.deliveryAddress.notes && (
                  <p className="mt-1 text-xs italic text-muted-ink">
                    Note: {selectedOrder.deliveryAddress.notes}
                  </p>
                )}
              </div>
            )}

            <div className="divide-y divide-border-subtle">
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-2.5">
                  <span>
                    {item.quantity} × {item.name}{' '}
                    <span className="text-xs text-muted-ink">({item.unit})</span>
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
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-forest">
                  <span>
                    Discount{selectedOrder.couponCode ? ` (${selectedOrder.couponCode})` : ''}
                  </span>
                  <span>-${selectedOrder.discount.toFixed(2)}</span>
                </div>
              )}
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

      {/* Transaction Receipt Modal */}
      <Modal
        open={Boolean(selectedTxn)}
        onClose={() => setSelectedTxn(null)}
        title={selectedTxn ? `Payment Receipt` : ''}
        description={selectedTxn ? `Order ${selectedTxn.orderNumber}` : ''}
      >
        {selectedTxn && (() => {
          const linkedOrder =
            selectedTxn.order && typeof selectedTxn.order === 'object'
              ? selectedTxn.order
              : undefined;
          return (
            <div className="space-y-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-gradient-to-r from-forest-50 to-lime-soft/40 p-4">
                <div>
                  <p className="text-xs font-medium text-muted-ink">Amount</p>
                  <p className="font-[var(--font-display)] text-2xl font-extrabold text-deep-green">
                    ${selectedTxn.amount.toFixed(2)}{' '}
                    <span className="text-xs font-semibold text-muted-ink">
                      {selectedTxn.currency || 'USD'}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={selectedTxn.method === 'stripe' ? 'info' : 'soft'}>
                    {selectedTxn.method === 'stripe' ? 'Stripe' : 'COD'}
                  </Badge>
                  <Badge variant={getOrderBadgeVariant(selectedTxn.status)}>
                    {selectedTxn.status}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2.5 rounded-[var(--radius-md)] border border-border-subtle p-3.5 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-medium text-muted-ink">Transaction ID</span>
                  <div className="flex items-center gap-1.5 text-right">
                    <code className="max-w-[210px] break-all font-mono text-ink">
                      {selectedTxn.transactionId}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyText(selectedTxn.transactionId)}
                      className="shrink-0 rounded p-1 text-muted-ink hover:bg-forest-50 hover:text-forest cursor-pointer"
                      aria-label="Copy transaction ID"
                    >
                      {copiedId === selectedTxn.transactionId ? (
                        <Check className="h-3.5 w-3.5 text-forest" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="font-medium text-muted-ink">Customer</span>
                  <span className="font-semibold text-ink">{selectedTxn.customerName}</span>
                </div>
                {linkedOrder?.storeName && (
                  <div className="flex justify-between gap-3">
                    <span className="font-medium text-muted-ink">Store</span>
                    <span className="font-semibold text-ink">{linkedOrder.storeName}</span>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <span className="font-medium text-muted-ink">
                    {selectedTxn.paidAt ? 'Paid At' : 'Created At'}
                  </span>
                  <span className="text-ink">
                    {new Date(selectedTxn.paidAt || selectedTxn.createdAt).toLocaleString()}
                  </span>
                </div>
                {selectedTxn.paymentIntentId && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-medium text-muted-ink">Payment Intent</span>
                    <code className="max-w-[210px] break-all text-right font-mono text-ink">
                      {selectedTxn.paymentIntentId}
                    </code>
                  </div>
                )}
              </div>

              {linkedOrder?.items && linkedOrder.items.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-muted-ink">Ordered Items</p>
                  <div className="divide-y divide-border-subtle rounded-[var(--radius-md)] border border-border-subtle px-3.5">
                    {linkedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between py-2 text-xs">
                        <span>
                          {item.quantity} × {item.name} ({item.unit})
                        </span>
                        <span className="font-semibold">${item.lineTotal.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </Modal>

      {/* Confirm Delete Modal */}
      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => !deleting && setPendingDelete(null)}
        title="Confirm Deletion"
        description={
          pendingDelete
            ? `Are you sure you want to permanently delete ${pendingDelete.label}? This action cannot be undone.`
            : ''
        }
        footer={
          <>
            <Button variant="ghost" disabled={deleting} onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button variant="destructive" isLoading={deleting} onClick={handleConfirmDelete}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-ink">
          Please confirm before removing this record from the marketplace database.
        </p>
      </Modal>
    </div>
  );
}
