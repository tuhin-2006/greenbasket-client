import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  HelpCircle,
  RefreshCcw,
  Shield,
  Truck,
} from 'lucide-react';
import { Breadcrumbs, Button, Card } from '@/components/ui';

export type InfoPageTopic = 'help' | 'delivery' | 'returns' | 'privacy' | 'terms';

interface TopicContent {
  title: string;
  subtitle: string;
  icon: typeof HelpCircle;
  sections: Array<{ heading: string; body: string; points?: string[] }>;
}

const TOPICS: Record<InfoPageTopic, TopicContent> = {
  help: {
    title: 'Help Center',
    subtitle:
      'Quick answers for ordering fresh groceries, managing accounts, and tracking deliveries.',
    icon: HelpCircle,
    sections: [
      {
        heading: 'How Ordering Works',
        body: 'Browse items from trusted local stores, add products to your cart, confirm your delivery address at checkout, and pay with Cash on Delivery or card via Stripe.',
      },
      {
        heading: 'Account & Store Manager Support',
        body: 'New Store Manager accounts start in pending status until approved by an administrator for platform safety.',
        points: [
          'Customers can cancel pending or confirmed orders directly from My Orders.',
          'Use the GreenBasket AI assistant button in the corner for meal ideas and alternatives.',
          'Contact support@greenbasket.com for urgent delivery issues.',
        ],
      },
    ],
  },
  delivery: {
    title: 'Delivery Information',
    subtitle:
      'Clear fees, doorstep handling, and real-time order status tracking across local stores.',
    icon: Truck,
    sections: [
      {
        heading: 'Delivery Charges & Free Shipping',
        body: 'Orders below $40 carry a flat $2.50 delivery fee per store order. Orders of $40 or more qualify for free standard delivery.',
      },
      {
        heading: 'Order Progress Stages',
        body: 'Store Managers update your order live so you always know when your groceries are on the way.',
        points: [
          'Pending',
          'Confirmed',
          'Processing',
          'Ready for Delivery',
          'Out for Delivery',
          'Delivered',
        ],
      },
    ],
  },
  returns: {
    title: 'Returns & Refunds',
    subtitle: 'Our freshness commitment ensures you only pay for quality groceries.',
    icon: RefreshCcw,
    sections: [
      {
        heading: 'Cancellations',
        body: 'You can cancel an order while its status is Pending or Confirmed from your Customer Dashboard. Product stock is automatically restored upon cancellation.',
      },
      {
        heading: 'Damaged or Missing Items',
        body: 'If any perishable product arrives damaged or missing, notify our support team at support@greenbasket.com with your order number within 24 hours of delivery.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How GreenBasket protects your personal information and payment data.',
    icon: Shield,
    sections: [
      {
        heading: 'Data We Store',
        body: 'We store only the information needed to fulfill your grocery orders: account name, email, optional phone number, delivery addresses, cart contents, and order history.',
      },
      {
        heading: 'Security Practices',
        body: 'Passwords are hashed with bcrypt, sessions use signed JWT tokens, and online card payments are processed securely by Stripe without storing your raw card details on our servers.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Guidelines for shoppers, Store Managers, and administrators using GreenBasket.',
    icon: FileText,
    sections: [
      {
        heading: 'Marketplace Accuracy',
        body: 'Product availability, pricing, and discounts are managed by verified Store Managers and recalculated server-side during checkout to guarantee accurate totals.',
      },
      {
        heading: 'Responsible Use',
        body: 'Accounts found abusing orders, submitting fraudulent information, or violating store policies may be suspended by platform administrators.',
      },
    ],
  },
};

export default function InfoPage({ topic }: { topic: InfoPageTopic }) {
  const content = TOPICS[topic];
  const Icon = content.icon;

  return (
    <div className="gb-container py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: content.title }]} />

      <div className="mt-6 max-w-3xl">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest">
          <Icon className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
          {content.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-ink sm:text-base">
          {content.subtitle}
        </p>

        <div className="mt-8 space-y-5">
          {content.sections.map((section) => (
            <Card key={section.heading} className="p-6">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-ink">
                {section.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-ink">{section.body}</p>
              {section.points && (
                <ul className="mt-4 space-y-2">
                  {section.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm text-ink">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/shop">
            <Button>Browse Shop</Button>
          </Link>
          <Link to="/">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
