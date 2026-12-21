import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface LogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { box: 'h-8 w-8 rounded-lg', svg: 'h-5 w-5', text: 'text-base' },
  md: { box: 'h-10 w-10 rounded-xl', svg: 'h-6 w-6', text: 'text-xl' },
  lg: { box: 'h-12 w-12 rounded-2xl', svg: 'h-7 w-7', text: 'text-2xl' },
};

export function Logo({
  variant = 'dark',
  size = 'md',
  showTagline = false,
  className,
}: LogoProps) {
  const s = sizeMap[size];
  const isLight = variant === 'light';

  return (
    <Link
      to="/"
      className={cn('inline-flex items-center gap-2.5 select-none group', className)}
      aria-label="GreenBasket Home"
    >
      <span
        className={cn(
          'flex shrink-0 items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105',
          isLight ? 'bg-fresh-lime text-deep-green' : 'bg-forest text-fresh-lime',
          s.box,
        )}
      >
        {/* Original GreenBasket basket + fresh leaf mark */}
        <svg
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={s.svg}
          aria-hidden="true"
        >
          {/* Fresh leaf sprouting from basket handle */}
          <path
            d="M14.5 9.5C14.5 5.6 17.8 3.2 21.5 3.5C21.2 7.2 18.6 9.8 14.5 9.5Z"
            fill="currentColor"
            opacity="0.95"
          />
          {/* Subtle second leaf */}
          <path
            d="M12.5 9.8C12.5 6.8 10.2 4.8 7.2 5C7.4 7.8 9.4 9.8 12.5 9.8Z"
            fill="currentColor"
            opacity="0.65"
          />
          {/* Basket rim */}
          <path
            d="M4.5 12.5H23.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Basket body */}
          <path
            d="M6.2 12.5L8.2 22.2C8.45 23.4 9.5 24.2 10.7 24.2H17.3C18.5 24.2 19.55 23.4 19.8 22.2L21.8 12.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Basket weave lines */}
          <path
            d="M11.5 16V20.5M16.5 16V20.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0.8"
          />
        </svg>
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-[var(--font-display)] font-extrabold tracking-tight',
            s.text,
            isLight ? 'text-white' : 'text-deep-green',
          )}
        >
          Green
          <span className={isLight ? 'text-fresh-lime' : 'text-forest'}>Basket</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-0.5 hidden text-[10px] font-medium uppercase tracking-[0.12em] sm:block',
              isLight ? 'text-white/65' : 'text-muted-ink',
            )}
          >
            Smart Grocery
          </span>
        )}
      </span>
    </Link>
  );
}
