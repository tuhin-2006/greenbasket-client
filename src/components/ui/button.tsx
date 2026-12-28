import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all duration-200 cursor-pointer select-none disabled:pointer-events-none disabled:opacity-55 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-warm-cream',
  {
    variants: {
      variant: {
        primary:
          'bg-forest text-white shadow-[var(--shadow-soft)] hover:bg-deep-green hover:shadow-[var(--shadow-card)]',
        secondary: 'bg-forest-50 text-deep-green border border-forest-100 hover:bg-forest-100/80',
        lime: 'bg-fresh-lime text-deep-green shadow-[var(--shadow-soft)] hover:brightness-95 hover:shadow-[var(--shadow-card)]',
        outline:
          'bg-white text-ink border border-border-strong hover:border-forest hover:text-forest hover:bg-forest-50/40',
        ghost: 'bg-transparent text-ink hover:bg-forest-50 hover:text-forest',
        destructive: 'bg-danger text-white shadow-[var(--shadow-soft)] hover:brightness-95',
      },
      size: {
        sm: 'h-9 px-3.5 text-sm rounded-[var(--radius-sm)]',
        md: 'h-11 px-5 text-sm rounded-[var(--radius-md)]',
        lg: 'h-12 px-7 text-[15px] rounded-[var(--radius-md)]',
        pill: 'h-11 px-6 text-sm rounded-full',
        icon: 'h-10 w-10 rounded-[var(--radius-md)] p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
        {children}
        {!isLoading && rightIcon}
      </button>
    );
  },
);

Button.displayName = 'Button';
