import { useState, type ChangeEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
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
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit3,
  Eye,
  Package,
  PackageX,
  Plus,
  RefreshCw,
  Search,
  Store,
  Trash2,
  Upload,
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
import { GROCERY_CATEGORIES } from '@/constants/catalog';
import { useCategories } from '@/hooks/useCatalog';
import { api, getApiErrorMessage } from '@/services/api';
import { notify } from '@/utils/toast';

interface ManagerOverview {
  store: {
    id: string;
    name: string;
    address: string;
    description?: string;
    contact?: string;
    logo?: string;
  } | null;
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  inProgressOrders?: number;
  completedOrders: number;
  cancelledOrders?: number;
  totalSales: number;
  recentOrders?: ManagerOrder[];
}

interface ManagerProduct {
  _id: string;
  name: string;
  description: string;
  category: string;
  storeName: string;
  price: number;
  discountPrice?: number | null;
  unit: string;
  stock: number;
  image: string;
  isAvailable: boolean;
  isFeatured: boolean;
}

interface ManagerOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  subtotal?: number;
  discount?: number;
  deliveryCharge?: number;
  paymentMethod?: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  items?: Array<{ name: string; unit: string; quantity: number; lineTotal: number }>;
  deliveryAddress?: {
    fullName: string;
    phone: string;
    streetAddress: string;
    city: string;
    notes?: string;
  };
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

export default function ManagerDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'overview';
  const queryClient = useQueryClient();

  // Store product filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);

  // Edit modal
  const [editing, setEditing] = useState<ManagerProduct | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Store settings modal
  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [savingStore, setSavingStore] = useState(false);
  const [storeForm, setStoreForm] = useState({
    name: '',
    address: '',
    contact: '',
    description: '',
    logo: '',
  });

  // Order details & delete confirmation modals
  const [selectedOrder, setSelectedOrder] = useState<ManagerOrder | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { data: dynamicCategories } = useCategories();
  const categoryNames = dynamicCategories?.length
    ? dynamicCategories.map((c) => c.name)
    : [...GROCERY_CATEGORIES];

  // Add product state
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: GROCERY_CATEGORIES[0] as string,
    price: '',
    discountPrice: '',
    unit: '1 kg',
    stock: '20',
    image: '',
    isFeatured: false,
  });
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);

  const overviewQuery = useQuery({
    queryKey: ['manager', 'overview'],
    queryFn: async () => {
      const { data } = await api.get<{ data: ManagerOverview }>('/manager/overview');
      return data.data;
    },
    retry: 0,
  });

  const productsQuery = useQuery({
    queryKey: ['manager', 'products', search, categoryFilter, page],
    queryFn: async () => {
      const { data } = await api.get<{
        data: ManagerProduct[];
        pagination: { total: number; page: number; totalPages: number };
      }>('/manager/products', {
        params: {
          search: search || undefined,
          category: categoryFilter || undefined,
          page,
          limit: 8,
        },
      });
      return data;
    },
    enabled: tab === 'store',
    retry: 0,
  });

  const ordersQuery = useQuery({
    queryKey: ['manager', 'orders'],
    queryFn: async () => {
      const { data } = await api.get<{ data: ManagerOrder[] }>('/manager/orders');
      return data.data;
    },
    enabled: tab === 'orders',
    retry: 0,
  });

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      notify.error('Invalid file', 'Only JPEG, PNG, and WebP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify.error('File too large', 'Maximum allowed image size is 5MB.');
      return;
    }

    setUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const { data } = await api.post<{ url: string }>('/uploads/image', {
        image: base64,
        mimeType: file.type,
      });
      setForm((prev) => ({ ...prev, image: data.url }));
      notify.success('Image uploaded', 'Product image uploaded to Cloudinary.');
    } catch (error) {
      notify.error('Upload failed', getApiErrorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  const handleCreateProduct = async () => {
    if (!form.name.trim() || !form.image.trim() || !form.price) {
      notify.error(
        'Missing fields',
        'Please fill product name, price, and upload/provide an image URL.',
      );
      return;
    }
    setCreating(true);
    try {
      await api.post('/products', {
        name: form.name.trim(),
        description: form.description.trim() || `${form.name.trim()} fresh from our store.`,
        category: form.category,
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
        unit: form.unit.trim(),
        stock: Number(form.stock),
        images: [form.image.trim()],
        isFeatured: form.isFeatured,
      });
      notify.success('Product added!', `${form.name} has been saved to your store.`);
      setForm({
        name: '',
        description: '',
        category: GROCERY_CATEGORIES[0],
        price: '',
        discountPrice: '',
        unit: '1 kg',
        stock: '20',
        image: '',
        isFeatured: false,
      });
      queryClient.invalidateQueries({ queryKey: ['manager'] });
      setSearchParams({ tab: 'store' });
    } catch (error) {
      notify.error('Could not add product', getApiErrorMessage(error));
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    setSavingEdit(true);
    try {
      await api.patch(`/products/${editing._id}`, {
        name: editing.name,
        price: Number(editing.price),
        discountPrice: editing.discountPrice ? Number(editing.discountPrice) : null,
        unit: editing.unit,
        stock: Number(editing.stock),
        isFeatured: editing.isFeatured,
      });
      notify.success('Product updated', 'Changes saved to MongoDB.');
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ['manager'] });
    } catch (error) {
      notify.error('Update failed', getApiErrorMessage(error));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteProduct = (id: string, name: string) => setPendingDelete({ id, name });

  const handleConfirmDeleteProduct = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${pendingDelete.id}`);
      notify.success('Deleted', `${pendingDelete.name} was removed from your store.`);
      setPendingDelete(null);
      queryClient.invalidateQueries({ queryKey: ['manager'] });
    } catch (error) {
      notify.error('Delete failed', getApiErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const openStoreSettings = () => {
    const s = overviewQuery.data?.store;
    if (!s) return;
    setStoreForm({
      name: s.name || '',
      address: s.address || '',
      contact: s.contact || '',
      description: s.description || '',
      logo: s.logo || '',
    });
    setStoreModalOpen(true);
  };

  const handleSaveStoreSettings = async () => {
    if (!storeForm.name.trim() || !storeForm.address.trim()) {
      notify.error('Missing fields', 'Store name and address are required.');
      return;
    }
    setSavingStore(true);
    try {
      await api.patch('/stores/my', {
        name: storeForm.name.trim(),
        address: storeForm.address.trim(),
        contact: storeForm.contact.trim(),
        description: storeForm.description.trim(),
        logo: storeForm.logo.trim(),
      });
      notify.success('Store updated', 'Your store details have been saved.');
      setStoreModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['manager'] });
      queryClient.invalidateQueries({ queryKey: ['stores'] });
    } catch (error) {
      notify.error('Update failed', getApiErrorMessage(error));
    } finally {
      setSavingStore(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, orderStatus: string) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { orderStatus });
      notify.success('Order updated', `Status changed to ${orderStatus.replace(/_/g, ' ')}.`);
      queryClient.invalidateQueries({ queryKey: ['manager'] });
    } catch (error) {
      notify.error('Status update failed', getApiErrorMessage(error));
    }
  };

  const ov = overviewQuery.data;
  const inventoryChartData = [
    { name: 'Available', value: ov?.availableProducts ?? 0 },
    { name: 'Low Stock', value: ov?.lowStockProducts ?? 0 },
    { name: 'Out of Stock', value: ov?.outOfStockProducts ?? 0 },
  ];
  const orderChartData = [
    { name: 'Pending', value: ov?.pendingOrders ?? 0, color: '#b7791f' },
    { name: 'In Progress', value: ov?.inProgressOrders ?? 0, color: '#1d6fa5' },
    { name: 'Completed', value: ov?.completedOrders ?? 0, color: '#176b45' },
    { name: 'Cancelled', value: ov?.cancelledOrders ?? 0, color: '#c63d35' },
  ].filter((d) => d.value > 0);
  const hasInventoryData = (ov?.totalProducts ?? 0) > 0;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Manager Dashboard', onClick: () => setSearchParams({}) },
            { label: tab === 'overview' ? 'Overview' : tab.replace('-', ' ') },
          ]}
        />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold text-deep-green sm:text-3xl">
              {tab === 'store'
                ? 'My Store & Products'
                : tab === 'add-product'
                  ? 'Add New Product'
                  : tab === 'orders'
                    ? 'Manage Orders'
                    : tab === 'profile'
                      ? 'Manager Profile'
                      : 'Store Manager Overview'}
            </h1>
            <p className="mt-1 text-sm text-muted-ink">
              {ov?.store
                ? `${ov.store.name} · ${ov.store.address}`
                : 'Scoped strictly to your assigned store.'}
            </p>
          </div>
          {tab === 'store' && ov?.store && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Edit3 className="h-4 w-4" />}
              onClick={openStoreSettings}
            >
              Edit Store Info
            </Button>
          )}
          {tab !== 'add-product' && (
            <Button
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setSearchParams({ tab: 'add-product' })}
            >
              Add Product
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
              title="Unable to load store analytics"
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
                    label: 'Total Products',
                    value: ov?.totalProducts ?? 0,
                    icon: <Store className="h-4.5 w-4.5" />,
                    cls: 'bg-forest-50 text-forest',
                  },
                  {
                    label: 'Available Products',
                    value: ov?.availableProducts ?? 0,
                    icon: <CheckCircle2 className="h-4.5 w-4.5" />,
                    cls: 'bg-forest-100 text-deep-green',
                  },
                  {
                    label: 'Low Stock Products',
                    value: ov?.lowStockProducts ?? 0,
                    icon: <AlertTriangle className="h-4.5 w-4.5" />,
                    cls: 'bg-warning-soft text-warning',
                  },
                  {
                    label: 'Out of Stock',
                    value: ov?.outOfStockProducts ?? 0,
                    icon: <PackageX className="h-4.5 w-4.5" />,
                    cls: 'bg-danger-soft text-danger',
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
                    label: 'Completed Orders',
                    value: ov?.completedOrders ?? 0,
                    icon: <CheckCircle2 className="h-4.5 w-4.5" />,
                    cls: 'bg-forest-100 text-deep-green',
                  },
                  {
                    label: 'Total Sales',
                    value: `$${(ov?.totalSales ?? 0).toFixed(2)}`,
                    icon: <DollarSign className="h-4.5 w-4.5" />,
                    cls: 'bg-lime-soft text-deep-green',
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
                      <span className="text-xs font-medium text-muted-ink">{stat.label}</span>
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-xl ${stat.cls}`}
                      >
                        {stat.icon}
                      </span>
                    </div>
                    <p className="mt-3 font-[var(--font-display)] text-2xl font-extrabold text-ink">
                      {stat.value}
                    </p>
                  </Card>
                ))}
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <Card className="p-5">
                  <h2 className="font-[var(--font-display)] text-base font-bold text-ink">
                    Inventory Health
                  </h2>
                  {hasInventoryData ? (
                    <div className="mt-4 h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={inventoryChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e8e1" />
                          <XAxis dataKey="name" fontSize={12} />
                          <YAxis allowDecimals={false} fontSize={12} />
                          <Tooltip />
                          <Bar dataKey="value" fill="#176b45" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="mt-4 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle bg-warm-cream/60 px-6 text-center">
                      <Package className="h-8 w-8 text-muted-ink/60" />
                      <p className="mt-2 text-sm font-semibold text-ink">No products in this store yet</p>
                      <p className="mt-1 text-xs text-muted-ink">
                        Add products to start tracking stock and receiving orders.
                      </p>
                      <Button
                        size="sm"
                        className="mt-4"
                        leftIcon={<Plus className="h-3.5 w-3.5" />}
                        onClick={() => setSearchParams({ tab: 'add-product' })}
                      >
                        Add First Product
                      </Button>
                    </div>
                  )}
                </Card>

                <Card className="p-5">
                  <h2 className="font-[var(--font-display)] text-base font-bold text-ink">
                    Order Completion
                  </h2>
                  {orderChartData.length > 0 ? (
                    <div className="mt-4 h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={orderChartData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={55}
                            outerRadius={85}
                          >
                            {orderChartData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="mt-4 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle bg-warm-cream/60 px-6 text-center">
                      <Clock className="h-8 w-8 text-muted-ink/60" />
                      <p className="mt-2 text-sm font-semibold text-ink">No orders yet</p>
                      <p className="mt-1 text-xs text-muted-ink">
                        Orders placed for {ov?.store?.name || 'your store'} will show up here.
                      </p>
                    </div>
                  )}
                </Card>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-[var(--font-display)] text-base font-bold text-ink">
                    Recent Store Orders
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs text-forest"
                    onClick={() => setSearchParams({ tab: 'orders' })}
                  >
                    View all orders
                  </Button>
                </div>
                {!ov?.recentOrders?.length ? (
                  <EmptyState
                    title="No incoming store orders yet"
                    description="When customers order products from your store, they will appear here immediately."
                  />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order #</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ov.recentOrders.map((o) => (
                        <TableRow key={o._id}>
                          <TableCell className="font-mono text-xs font-semibold text-deep-green">
                            {o.orderNumber}
                          </TableCell>
                          <TableCell>{o.customerName}</TableCell>
                          <TableCell className="font-semibold">
                            ${o.totalAmount.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                o.paymentStatus === 'paid'
                                  ? 'success'
                                  : ['failed', 'refunded', 'cancelled'].includes(o.paymentStatus)
                                    ? 'danger'
                                    : 'warning'
                              }
                            >
                              {o.paymentStatus}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                o.orderStatus === 'delivered'
                                  ? 'success'
                                  : o.orderStatus === 'cancelled'
                                    ? 'danger'
                                    : 'soft'
                              }
                            >
                              {o.orderStatus.replace(/_/g, ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              leftIcon={<Eye className="h-3.5 w-3.5" />}
                              onClick={() => setSelectedOrder(o)}
                            >
                              View
                            </Button>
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

      {/* MY STORE / PRODUCTS */}
      {tab === 'store' && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <Input
                placeholder="Search store products..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <div className="sm:w-56">
              <Select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { label: 'All Categories', value: '' },
                  ...categoryNames.map((c) => ({ label: c, value: c })),
                ]}
              />
            </div>
          </div>

          {productsQuery.isLoading ? (
            <TableSkeleton rows={5} cols={6} />
          ) : productsQuery.isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="Unable to load store products"
              description={getApiErrorMessage(productsQuery.error)}
              action={
                <Button variant="outline" size="sm" onClick={() => productsQuery.refetch()}>
                  Retry
                </Button>
              }
            />
          ) : !productsQuery.data?.data?.length ? (
            <EmptyState
              title="No products in your store yet"
              description="Add your first grocery product to start accepting customer orders."
              action={
                <Button onClick={() => setSearchParams({ tab: 'add-product' })}>Add Product</Button>
              }
            />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productsQuery.data.data.map((p) => (
                    <TableRow key={p._id}>
                      <TableCell className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-10 w-10 rounded-lg object-cover bg-cream-dark"
                        />
                        <div>
                          <p className="font-semibold text-ink">{p.name}</p>
                          <p className="text-xs text-muted-ink">{p.unit}</p>
                        </div>
                      </TableCell>
                      <TableCell>{p.category}</TableCell>
                      <TableCell className="font-semibold">
                        ${(p.discountPrice ?? p.price).toFixed(2)}
                      </TableCell>
                      <TableCell>{p.stock}</TableCell>
                      <TableCell>
                        <Badge
                          variant={p.stock <= 0 ? 'danger' : p.stock <= 5 ? 'warning' : 'success'}
                        >
                          {p.stock <= 0 ? 'Out of Stock' : p.stock <= 5 ? 'Low Stock' : 'In Stock'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                            onClick={() => setEditing(p)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-danger hover:bg-danger-soft"
                            onClick={() => handleDeleteProduct(p._id, p.name)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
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

      {/* ADD PRODUCT */}
      {tab === 'add-product' && (
        <Card className="max-w-3xl p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Product Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Organic Hass Avocados"
            />
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={categoryNames.map((c) => ({ label: c, value: c }))}
            />
            <div className="sm:col-span-2">
              <Input
                label="Store Name"
                value={overviewQuery.data?.store?.name || 'No store assigned yet'}
                readOnly
                disabled
                helperText="Products are automatically linked to your assigned store for security."
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Fresh details, origin, storage tips..."
              />
            </div>
            <Input
              label="Regular Price ($)"
              type="number"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <Input
              label="Discounted Price ($) (Optional)"
              type="number"
              step="0.01"
              value={form.discountPrice}
              onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
            />
            <Input
              label="Unit"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              placeholder="e.g. 500g, 1 kg, 1L bottle"
            />
            <Input
              label="Stock Quantity"
              type="number"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
            <div className="sm:col-span-2">
              <Input
                label="Product Image URL"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="Upload below via Cloudinary or paste https://..."
              />
            </div>
            <div className="sm:col-span-2 flex flex-wrap items-center gap-4 rounded-[var(--radius-md)] border border-dashed border-border-strong bg-warm-cream p-4">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-md)] bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-deep-green">
                <Upload className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload via Cloudinary'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
              </label>
              <span className="text-xs text-muted-ink">JPEG, PNG, or WebP · Max 5MB</span>
              {form.image && (
                <img
                  src={form.image}
                  alt="Preview"
                  className="ml-auto h-14 w-14 rounded-lg object-cover border border-border-subtle"
                />
              )}
            </div>
            <label className="sm:col-span-2 flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="h-4 w-4 accent-forest cursor-pointer"
              />
              <span>Feature this product on the homepage</span>
            </label>
          </div>

          <Button className="mt-6" size="lg" isLoading={creating} onClick={handleCreateProduct}>
            Add Product
          </Button>
        </Card>
      )}

      {/* MANAGE ORDERS */}
      {tab === 'orders' && (
        <>
          {ordersQuery.isLoading ? (
            <TableSkeleton rows={5} cols={7} />
          ) : ordersQuery.isError ? (
            <EmptyState
              icon={<RefreshCw className="h-6 w-6" />}
              title="Unable to load incoming orders"
              description={getApiErrorMessage(ordersQuery.error)}
              action={
                <Button variant="outline" size="sm" onClick={() => ordersQuery.refetch()}>
                  Retry
                </Button>
              }
            />
          ) : !ordersQuery.data?.length ? (
            <EmptyState
              title="No incoming store orders"
              description="Orders placed for your assigned store will appear here."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Order Status</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ordersQuery.data.map((o) => (
                  <TableRow key={o._id}>
                    <TableCell>
                      <p className="font-mono text-xs font-semibold text-deep-green">
                        {o.orderNumber}
                      </p>
                      <p className="text-[11px] text-muted-ink">
                        {o.items?.reduce((sum, i) => sum + i.quantity, 0) || 0} item(s)
                      </p>
                    </TableCell>
                    <TableCell>{o.customerName}</TableCell>
                    <TableCell className="text-xs text-muted-ink whitespace-nowrap">
                      <p>{new Date(o.createdAt).toLocaleDateString()}</p>
                      <p className="text-[11px]">
                        {new Date(o.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </TableCell>
                    <TableCell className="font-semibold">${o.totalAmount.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex flex-col items-start gap-1">
                        <Badge
                          variant={
                            o.paymentStatus === 'paid'
                              ? 'success'
                              : ['failed', 'refunded', 'cancelled'].includes(o.paymentStatus)
                                ? 'danger'
                                : 'warning'
                          }
                        >
                          {o.paymentStatus}
                        </Badge>
                        {o.paymentMethod && (
                          <span className="text-[10px] font-semibold uppercase text-muted-ink">
                            {o.paymentMethod}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[180px]">
                      <Select
                        value={o.orderStatus}
                        onChange={(e) => handleUpdateOrderStatus(o._id, e.target.value)}
                        options={ORDER_STATUS_OPTIONS}
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        onClick={() => setSelectedOrder(o)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </>
      )}

      {/* PROFILE */}
      {tab === 'profile' && <ProfileManager />}

      {/* Edit Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Product"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button isLoading={savingEdit} onClick={handleSaveEdit}>
              Save Changes
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <Input
              label="Name"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Price ($)"
                type="number"
                step="0.01"
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
              />
              <Input
                label="Discount Price ($)"
                type="number"
                step="0.01"
                placeholder="Optional"
                value={editing.discountPrice ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    discountPrice: e.target.value ? Number(e.target.value) : null,
                  })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Stock"
                type="number"
                value={editing.stock}
                onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
              />
              <Input
                label="Unit"
                value={editing.unit}
                onChange={(e) => setEditing({ ...editing, unit: e.target.value })}
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={editing.isFeatured}
                onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                className="h-4 w-4 accent-forest cursor-pointer"
              />
              <span>Feature on homepage</span>
            </label>
          </div>
        )}
      </Modal>

      {/* Order Details Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : ''}
        description={selectedOrder ? `Customer: ${selectedOrder.customerName}` : ''}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            {selectedOrder.deliveryAddress && (
              <div className="rounded-[var(--radius-md)] bg-warm-cream p-3.5">
                <p className="text-xs font-bold uppercase text-muted-ink">Delivery Details</p>
                <p className="mt-1 font-semibold text-ink">
                  {selectedOrder.deliveryAddress.fullName}
                </p>
                <p className="text-xs text-muted-ink">{selectedOrder.deliveryAddress.phone}</p>
                <p className="text-xs text-muted-ink">
                  {selectedOrder.deliveryAddress.streetAddress},{' '}
                  {selectedOrder.deliveryAddress.city}
                </p>
                {selectedOrder.deliveryAddress.notes && (
                  <p className="mt-1.5 text-xs italic text-deep-green">
                    Note: {selectedOrder.deliveryAddress.notes}
                  </p>
                )}
              </div>
            )}
            <div className="divide-y divide-border-subtle">
              {(selectedOrder.items || []).map((item, idx) => (
                <div key={idx} className="flex justify-between py-2">
                  <span>
                    {item.quantity} × {item.name} ({item.unit})
                  </span>
                  <span className="font-semibold">${item.lineTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between border-t border-border-subtle pt-3 text-base font-extrabold text-deep-green">
              <span>Total</span>
              <span>${selectedOrder.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Store Settings Modal */}
      <Modal
        open={storeModalOpen}
        onClose={() => setStoreModalOpen(false)}
        title="Edit Store Details"
        description="Update your assigned store's public name, address, contact, and description."
        footer={
          <>
            <Button variant="ghost" onClick={() => setStoreModalOpen(false)}>
              Cancel
            </Button>
            <Button isLoading={savingStore} onClick={handleSaveStoreSettings}>
              Save Store Info
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Store Name"
            value={storeForm.name}
            onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
          />
          <Input
            label="Address"
            value={storeForm.address}
            onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
          />
          <Input
            label="Contact Number"
            value={storeForm.contact}
            onChange={(e) => setStoreForm({ ...storeForm, contact: e.target.value })}
          />
          <Input
            label="Description"
            value={storeForm.description}
            onChange={(e) => setStoreForm({ ...storeForm, description: e.target.value })}
          />
          <Input
            label="Logo Image URL (Optional)"
            value={storeForm.logo}
            onChange={(e) => setStoreForm({ ...storeForm, logo: e.target.value })}
            placeholder="https://..."
          />
        </div>
      </Modal>

      {/* Confirm Delete Product Modal */}
      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => !deleting && setPendingDelete(null)}
        title="Delete Product"
        description={
          pendingDelete
            ? `Are you sure you want to delete "${pendingDelete.name}" from your store?`
            : ''
        }
        footer={
          <>
            <Button variant="ghost" disabled={deleting} onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button variant="destructive" isLoading={deleting} onClick={handleConfirmDeleteProduct}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-ink">This action cannot be undone.</p>
      </Modal>
    </div>
  );
}
