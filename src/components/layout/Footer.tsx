import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { api, getApiErrorMessage } from '@/services/api';
import { notify } from '@/utils/toast';

function XBrandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 21v-7.5h2.5l.375-3H13.5V8.625c0-.87.242-1.463 1.49-1.463H16.5V4.477A20.3 20.3 0 0 0 14.2 4.35c-2.275 0-3.833 1.39-3.833 3.94V10.5H7.8v3h2.567V21h3.133Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M21.58 7.19a2.51 2.51 0 0 0-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42a2.51 2.51 0 0 0-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81a2.51 2.51 0 0 0 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42a2.51 2.51 0 0 0 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81ZM10 15.1V8.9l5.2 3.1L10 15.1Z" />
    </svg>
  );
}

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop Groceries', to: '/shop' },
  { label: 'Shopping Cart', to: '/cart' },
  { label: 'Login', to: '/login' },
  { label: 'Create Account', to: '/register' },
];

const CATEGORIES = [
  'Fresh Produce',
  'Dairy & Eggs',
  'Bakery',
  'Pantry Staples',
  'Beverages',
  'Snacks',
];

const SUPPORT_LINKS = [
  { label: 'Help Center', to: '/help' },
  { label: 'Delivery Information', to: '/delivery-info' },
  { label: 'Returns & Refunds', to: '/returns' },
  { label: 'Track Your Order', to: '/dashboard/customer' },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post<{ message: string; alreadySubscribed?: boolean }>(
        '/newsletter',
        { email: trimmed },
      );
      setSubscribed(true);
      setEmail('');
      notify.success(data.alreadySubscribed ? 'Already subscribed' : 'Subscribed!', data.message);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="gb-footer-surface relative mt-auto overflow-hidden text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-fresh-lime/10 blur-3xl"
      />
      <div className="gb-container relative z-10 py-14 sm:py-16">
        {/* Newsletter Band */}
        <div className="gb-glass-dark mb-12 flex flex-col justify-between gap-6 rounded-[var(--radius-xl)] p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-md">
            <h3 className="font-[var(--font-display)] text-xl font-bold text-white sm:text-2xl">
              Fresh offers in your inbox
            </h3>
            <p className="mt-1.5 text-sm text-white/70">
              Weekly seasonal harvests, store discounts, and smart meal prep tips.
            </p>
          </div>
          <form onSubmit={handleSubscribe} noValidate className="w-full max-w-md">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="you@example.com"
                aria-label="Email address for newsletter"
                className="h-11 min-h-[44px] w-full shrink-0 rounded-full border border-white/20 bg-white/10 px-4 text-sm text-white placeholder:text-white/50 focus:border-fresh-lime focus:outline-none focus:ring-2 focus:ring-fresh-lime/30 sm:flex-1"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-fresh-lime px-6 text-sm font-bold text-deep-green transition-all hover:brightness-95 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Saving...' : 'Subscribe'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            {error && <p className="mt-2 pl-2 text-xs text-red-300">{error}</p>}
            {subscribed && !error && (
              <p className="mt-2 pl-2 text-xs text-fresh-lime">
                Thanks for subscribing to GreenBasket updates.
              </p>
            )}
          </form>
        </div>

        {/* Footer Grid */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-3">
            <Logo variant="light" showTagline />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              GreenBasket connects households with trusted local grocery stores for fresh produce,
              fair prices, and fast doorstep delivery.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {[
                { label: 'X', href: 'https://x.com', icon: <XBrandIcon className="h-4 w-4" /> },
                {
                  label: 'Facebook',
                  href: 'https://facebook.com',
                  icon: <FacebookIcon className="h-4 w-4" />,
                },
                {
                  label: 'Instagram',
                  href: 'https://instagram.com',
                  icon: <InstagramIcon className="h-4 w-4" />,
                },
                {
                  label: 'YouTube',
                  href: 'https://youtube.com',
                  icon: <YoutubeIcon className="h-4 w-4" />,
                },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Follow GreenBasket on ${social.label}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-all hover:border-fresh-lime hover:bg-fresh-lime hover:text-deep-green"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="font-[var(--font-display)] text-sm font-bold uppercase tracking-wider text-fresh-lime">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-white/75 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h4 className="font-[var(--font-display)] text-sm font-bold uppercase tracking-wider text-fresh-lime">
              Categories
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/shop?category=${encodeURIComponent(category)}`}
                    className="text-white/75 transition-colors hover:text-white"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-2">
            <h4 className="font-[var(--font-display)] text-sm font-bold uppercase tracking-wider text-fresh-lime">
              Support
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-white/75 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h4 className="font-[var(--font-display)] text-sm font-bold uppercase tracking-wider text-fresh-lime">
              Contact
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-fresh-lime" />
                <span>Gulshan 2, Dhaka 1212, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-fresh-lime" />
                <a href="tel:+8801700000000" className="hover:text-white">
                  +880 1700-000000
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-fresh-lime" />
                <a
                  href="mailto:support@greenbasket.com"
                  className="whitespace-nowrap hover:text-white"
                >
                  support@greenbasket.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} GreenBasket. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
