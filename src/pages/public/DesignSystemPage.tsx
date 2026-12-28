import { useState } from 'react';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBasket,
  ShoppingCart,
  Store,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Dropdown,
  EmptyState,
  FadeInUp,
  HoverLift,
  Input,
  Modal,
  Pagination,
  ProductCardSkeleton,
  Select,
  Sidebar,
  StaggerContainer,
  StaggerItem,
  StatCardSkeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
  type SidebarNavItem,
} from '@/components/ui';
import { notify } from '@/utils/toast';

const COLOR_TOKENS = [
  { name: 'Forest Green', hex: '#176B45', token: '--color-forest', dark: true },
  { name: 'Deep Green', hex: '#104A32', token: '--color-deep-green', dark: true },
  { name: 'Fresh Lime', hex: '#B8E986', token: '--color-fresh-lime', dark: false },
  { name: 'Warm Cream', hex: '#FAF9F3', token: '--color-warm-cream', dark: false, border: true },
  { name: 'White Surface', hex: '#FFFFFF', token: '--color-surface', dark: false, border: true },
  { name: 'Primary Text', hex: '#202A24', token: '--color-ink', dark: true },
  { name: 'Muted Text', hex: '#78827B', token: '--color-muted-ink', dark: true },
];

const SAMPLE_PRODUCTS = [
  {
    id: '1',
    name: 'Organic Hass Avocados',
    store: 'Green Valley Market',
    category: 'Fresh Produce',
    unit: '500g (2–3 pcs)',
    price: 4.5,
    originalPrice: 5.5,
    badge: '18% OFF',
    image:
      'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: '2',
    name: 'Farm-Fresh Strawberries',
    store: 'Harvest Corner',
    category: 'Seasonal Fruits',
    unit: '250g punnet',
    price: 3.9,
    originalPrice: null,
    badge: 'Fresh Today',
    image:
      'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: '3',
    name: 'Artisan Sourdough Loaf',
    store: 'Hearth & Grain',
    category: 'Bakery',
    unit: '650g loaf',
    price: 5.2,
    originalPrice: 6.0,
    badge: 'Bestseller',
    image:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
  },
];

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'products', label: 'My Store', icon: <Store className="h-4 w-4" />, badge: 24 },
  { id: 'orders', label: 'Orders', icon: <Package className="h-4 w-4" />, badge: 5 },
  { id: 'customers', label: 'Customers', icon: <Users className="h-4 w-4" /> },
  { id: 'transactions', label: 'Transactions', icon: <CreditCard className="h-4 w-4" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

const SAMPLE_ORDERS = [
  {
    id: '#GB-1042',
    customer: 'Nadia Rahman',
    total: '$48.60',
    status: 'Delivered',
    variant: 'success' as const,
  },
  {
    id: '#GB-1043',
    customer: 'Tariq Hasan',
    total: '$32.40',
    status: 'Processing',
    variant: 'info' as const,
  },
  {
    id: '#GB-1044',
    customer: 'Sadia Islam',
    total: '$19.80',
    status: 'Pending',
    variant: 'warning' as const,
  },
  {
    id: '#GB-1045',
    customer: 'Arif Chowdhury',
    total: '$64.10',
    status: 'Cancelled',
    variant: 'danger' as const,
  },
];

export default function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(2);
  const [activeNav, setActiveNav] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [category, setCategory] = useState('produce');
  const [showSkeletons, setShowSkeletons] = useState(false);

  return (
    <div className="min-h-screen bg-warm-cream text-ink">
      {/* Top header */}
      <header className="sticky top-0 z-30 border-b border-border-subtle bg-white/90 backdrop-blur-md">
        <div className="gb-container flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-fresh-lime shadow-sm">
              <ShoppingBasket className="h-5 w-5" />
            </div>
            <div>
              <span className="font-[var(--font-display)] text-lg font-extrabold tracking-tight text-deep-green">
                Green<span className="text-forest">Basket</span>
              </span>
              <span className="ml-2 hidden rounded-full bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-forest sm:inline">
                Design System v1.0
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              onClick={() =>
                notify.info('Fresh restock', 'Organic produce just arrived at Green Valley Market.')
              }
            >
              <Bell className="h-4.5 w-4.5" />
            </Button>

            <Dropdown
              trigger={
                <Button variant="outline" size="sm" leftIcon={<User className="h-4 w-4" />}>
                  Account
                </Button>
              }
              items={[
                {
                  label: 'Profile Settings',
                  icon: <Settings className="h-4 w-4" />,
                  onClick: () => notify.info('Profile clicked'),
                },
                {
                  label: 'My Orders',
                  icon: <Package className="h-4 w-4" />,
                  onClick: () => notify.info('Orders clicked'),
                },
                {
                  label: 'Sign Out',
                  icon: <LogOut className="h-4 w-4" />,
                  danger: true,
                  dividerAbove: true,
                  onClick: () => notify.warning('Signed out (demo)'),
                },
              ]}
            />
          </div>
        </div>
      </header>

      <main className="gb-container space-y-16 py-10 sm:py-14">
        {/* Hero Intro */}
        <FadeInUp>
          <section className="relative overflow-hidden rounded-[var(--radius-xl)] bg-deep-green p-8 text-white shadow-[var(--shadow-card)] sm:p-12">
            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Badge variant="lime" className="mb-4">
                  <Leaf className="h-3.5 w-3.5" />
                  Brand Identity &amp; Foundations
                </Badge>
                <h1 className="font-[var(--font-display)] text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                  Fresh, calm, startup-grade grocery UI.
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                  GreenBasket pairs Forest Green trust, Warm Cream comfort, and Fresh Lime energy
                  with Manrope &amp; DM Sans typography and accessible, motion-first primitives.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button
                    variant="lime"
                    size="lg"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                    onClick={() => setModalOpen(true)}
                  >
                    Preview Modal
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white hover:border-white/50"
                    onClick={() =>
                      notify.success('Added to basket', 'Organic Hass Avocados added to your cart.')
                    }
                  >
                    Trigger Toast
                  </Button>
                </div>
              </div>
              <div className="hidden lg:col-span-5 lg:block">
                <div className="overflow-hidden rounded-[var(--radius-lg)] border border-white/15 shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80"
                    alt="Fresh organic vegetables arranged at a grocery market"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            </div>
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-fresh-lime/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-forest/60 blur-3xl" />
          </section>
        </FadeInUp>

        {/* Breadcrumbs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
          <Breadcrumbs
            items={[
              { label: 'GreenBasket', onClick: () => notify.info('Home clicked') },
              { label: 'Foundations', onClick: () => notify.info('Foundations clicked') },
              { label: 'Design System' },
            ]}
          />
          <p className="text-xs font-medium text-muted-ink">
            Reduced-motion respected via{' '}
            <code className="rounded bg-cream-dark px-1.5 py-0.5 text-ink">MotionConfig</code>
          </p>
        </div>

        {/* 1. Color Palette */}
        <FadeInUp>
          <section className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-ink">Color Palette</h2>
              <p className="mt-1 text-sm text-muted-ink">
                Accessible contrast ratios across warm cream backgrounds, white surfaces, and deep
                green accents.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
              {COLOR_TOKENS.map((c) => (
                <div
                  key={c.hex}
                  className="overflow-hidden rounded-[var(--radius-lg)] border border-border-subtle bg-white shadow-[var(--shadow-soft)]"
                >
                  <div
                    className={`h-24 w-full ${c.border ? 'border-b border-border-subtle' : ''}`}
                    style={{ backgroundColor: c.hex }}
                  />
                  <div className="p-3">
                    <p className="text-xs font-bold text-ink">{c.name}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-ink">{c.hex}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </FadeInUp>

        {/* 2. Typography */}
        <FadeInUp>
          <section className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-ink">Typography</h2>
              <p className="mt-1 text-sm text-muted-ink">
                Display headings in <strong>Manrope</strong> paired with readable body copy in{' '}
                <strong>DM Sans</strong>.
              </p>
            </div>
            <Card>
              <CardContent className="divide-y divide-border-subtle p-6">
                <div className="flex flex-col gap-1 pb-5 sm:flex-row sm:items-baseline sm:justify-between">
                  <span className="font-[var(--font-display)] text-4xl font-extrabold tracking-tight text-ink">
                    Display / H1 — Farm-fresh daily
                  </span>
                  <span className="font-mono text-xs text-muted-ink">Manrope · 800 · 36–48px</span>
                </div>
                <div className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between">
                  <span className="font-[var(--font-display)] text-2xl font-bold text-ink">
                    Section Heading / H2 — Curated groceries
                  </span>
                  <span className="font-mono text-xs text-muted-ink">Manrope · 700 · 24px</span>
                </div>
                <div className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between">
                  <span className="font-[var(--font-display)] text-lg font-bold text-ink">
                    Card Title / H3 — Organic Hass Avocados
                  </span>
                  <span className="font-mono text-xs text-muted-ink">Manrope · 700 · 18px</span>
                </div>
                <div className="flex flex-col gap-1 pt-5 sm:flex-row sm:items-baseline sm:justify-between">
                  <p className="max-w-xl text-sm leading-relaxed text-muted-ink">
                    Body Copy — Crisp, balanced, and effortless to scan across mobile grocery cards,
                    checkout forms, and analytics tables.
                  </p>
                  <span className="font-mono text-xs text-muted-ink">DM Sans · 400 · 14–16px</span>
                </div>
              </CardContent>
            </Card>
          </section>
        </FadeInUp>

        {/* 3. Buttons & Badges */}
        <FadeInUp>
          <section className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Buttons</CardTitle>
                <CardDescription>
                  Consistent heights, tactile hover lift, loading &amp; icon slots.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="lime">Fresh Lime</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Delete</Button>
                <Button size="pill" leftIcon={<Plus className="h-4 w-4" />}>
                  Add to Cart
                </Button>
                <Button isLoading>Saving</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Badges</CardTitle>
                <CardDescription>
                  Used for discounts, availability, categories, and order statuses.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-2.5">
                <Badge variant="primary">In Stock</Badge>
                <Badge variant="lime">20% OFF</Badge>
                <Badge variant="soft">Organic</Badge>
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" />
                  Delivered
                </Badge>
                <Badge variant="info">Processing</Badge>
                <Badge variant="warning">Low Stock</Badge>
                <Badge variant="danger">Out of Stock</Badge>
                <Badge variant="outline">Free Delivery</Badge>
              </CardContent>
            </Card>
          </section>
        </FadeInUp>

        {/* 4. Form Controls */}
        <FadeInUp>
          <section className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-ink">Inputs &amp; Selects</h2>
              <p className="mt-1 text-sm text-muted-ink">
                Accessible labels, helper text, error states, and clean focus rings.
              </p>
            </div>
            <Card>
              <CardContent className="grid items-start gap-5 p-6 sm:grid-cols-2 lg:grid-cols-3">
                <Input
                  label="Search Products"
                  placeholder="Search apples, milk, rice..."
                  leftIcon={<Search className="h-4 w-4" />}
                  helperText="Supports instant filtering & pagination."
                />
                <Select
                  label="Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  options={[
                    { label: 'Fresh Produce', value: 'produce' },
                    { label: 'Dairy & Eggs', value: 'dairy' },
                    { label: 'Bakery', value: 'bakery' },
                    { label: 'Pantry Staples', value: 'pantry' },
                  ]}
                />
                <Input
                  label="Delivery Phone"
                  defaultValue="01700"
                  error="Please enter a valid 11-digit contact number."
                />
              </CardContent>
            </Card>
          </section>
        </FadeInUp>

        {/* 5. Product Cards + Skeleton Toggle */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-ink">Product Cards &amp; Skeletons</h2>
              <p className="mt-1 text-sm text-muted-ink">
                Uniform height, crisp imagery, hover lift motion, and shimmer loading states.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setShowSkeletons((prev) => !prev)}>
              {showSkeletons ? 'Show Loaded Cards' : 'Preview Skeletons'}
            </Button>
          </div>

          {showSkeletons ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          ) : (
            <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SAMPLE_PRODUCTS.map((product) => (
                <StaggerItem key={product.id}>
                  <HoverLift className="h-full">
                    <Card interactive className="flex h-full flex-col overflow-hidden">
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-dark">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          loading="lazy"
                        />
                        <Badge
                          variant={product.originalPrice ? 'lime' : 'primary'}
                          className="absolute left-3 top-3 shadow-sm"
                        >
                          {product.badge}
                        </Badge>
                      </div>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between text-xs font-medium text-muted-ink">
                          <span>{product.category}</span>
                          <span>{product.unit}</span>
                        </div>
                        <CardTitle className="mt-1 text-base">{product.name}</CardTitle>
                        <CardDescription className="text-xs">{product.store}</CardDescription>
                      </CardHeader>
                      <CardFooter className="mt-auto pt-3">
                        <div className="flex items-baseline gap-2">
                          <span className="font-[var(--font-display)] text-lg font-extrabold text-deep-green">
                            ${product.price.toFixed(2)}
                          </span>
                          {product.originalPrice && (
                            <span className="text-xs text-muted-ink line-through">
                              ${product.originalPrice.toFixed(2)}
                            </span>
                          )}
                        </div>
                        <Button
                          size="pill"
                          className="h-9 px-4 text-xs"
                          leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}
                          onClick={() =>
                            notify.success('Added to Cart', `${product.name} is in your basket.`)
                          }
                        >
                          Add
                        </Button>
                      </CardFooter>
                    </Card>
                  </HoverLift>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </section>

        {/* 6. Sidebar, Table & Pagination */}
        <FadeInUp>
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-ink">
                  Dashboard Sidebar, Table &amp; Pagination
                </h2>
                <p className="mt-1 text-sm text-muted-ink">
                  Full-width responsive layout patterns ready for Admin, Manager, and Customer
                  dashboards.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="lg:hidden"
                leftIcon={<Menu className="h-4 w-4" />}
                onClick={() => setMobileSidebarOpen(true)}
              >
                Open Sidebar
              </Button>
            </div>

            <div className="flex flex-col gap-6 lg:flex-row">
              <Sidebar
                brand={
                  <div className="flex items-center gap-2 font-[var(--font-display)] text-base font-extrabold text-white">
                    <ShoppingBasket className="h-5 w-5 text-fresh-lime" />
                    GreenBasket
                  </div>
                }
                items={SIDEBAR_ITEMS}
                activeId={activeNav}
                onSelect={setActiveNav}
                mobileOpen={mobileSidebarOpen}
                onCloseMobile={() => setMobileSidebarOpen(false)}
                footer={
                  <div className="rounded-[var(--radius-md)] bg-white/10 p-3 text-xs text-white/80">
                    <p className="font-semibold text-white">Store Manager</p>
                    <p className="mt-0.5 truncate">Green Valley Market</p>
                  </div>
                }
              />

              <div className="min-w-0 flex-1 space-y-5">
                {showSkeletons ? (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <StatCardSkeleton />
                      <StatCardSkeleton />
                    </div>
                    <TableSkeleton rows={4} cols={4} />
                  </>
                ) : (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Card className="p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-ink">
                            Monthly Revenue
                          </span>
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest">
                            <TrendingUp className="h-4.5 w-4.5" />
                          </span>
                        </div>
                        <p className="mt-3 font-[var(--font-display)] text-3xl font-extrabold text-ink">
                          $14,820
                        </p>
                        <p className="mt-1 text-xs font-medium text-forest">+12.4% vs last month</p>
                      </Card>
                      <Card className="p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-ink">Active Orders</span>
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-soft text-deep-green">
                            <Package className="h-4.5 w-4.5" />
                          </span>
                        </div>
                        <p className="mt-3 font-[var(--font-display)] text-3xl font-extrabold text-ink">
                          38
                        </p>
                        <p className="mt-1 text-xs font-medium text-muted-ink">
                          5 awaiting confirmation
                        </p>
                      </Card>
                    </div>

                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {SAMPLE_ORDERS.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="font-mono text-xs font-semibold text-deep-green">
                              {order.id}
                            </TableCell>
                            <TableCell className="font-medium">{order.customer}</TableCell>
                            <TableCell className="font-semibold">{order.total}</TableCell>
                            <TableCell>
                              <Badge variant={order.variant}>{order.status}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <p className="text-xs text-muted-ink">Showing page {page} of 5</p>
                      <Pagination currentPage={page} totalPages={5} onPageChange={setPage} />
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>
        </FadeInUp>

        {/* 7. Empty State */}
        <FadeInUp>
          <section className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-ink">Empty State</h2>
              <p className="mt-1 text-sm text-muted-ink">
                Warm, helpful guidance when carts, orders, or search results are empty.
              </p>
            </div>
            <EmptyState
              title="Your basket is empty"
              description="Explore fresh produce, pantry essentials, and daily offers from trusted local grocery stores."
              action={
                <Button
                  size="pill"
                  leftIcon={<ShoppingBasket className="h-4 w-4" />}
                  onClick={() =>
                    notify.info('Browse Shop', 'Navigating to shop page in the next phase.')
                  }
                >
                  Start Shopping
                </Button>
              }
            />
          </section>
        </FadeInUp>
      </main>

      {/* Modal Preview */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Quick Product Preview"
        description="Animated modal with backdrop blur, ESC close, and scroll locking."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setModalOpen(false);
                notify.success('Confirmed', 'Your action has been saved.');
              }}
            >
              Confirm Action
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted-ink">
          Every overlay in GreenBasket shares consistent spacing, border radius, and motion timing
          so dialogs feel calm and predictable across desktop and mobile devices.
        </p>
      </Modal>
    </div>
  );
}
