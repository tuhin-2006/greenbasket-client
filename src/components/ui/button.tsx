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
          'gb-btn-sheen bg-gradient-to-b from-forest to-[#0f5234] text-white shadow-[0_6px_18px_-6px_rgba(10,53,36,0.45),inset_0_1px_0_rgba(255,255,255,0.18)] hover:from-[#177249] hover:to-deep-green hover:shadow-[0_12px_26px_-8px_rgba(10,53,36,0.52)]',
        secondary:
          'bg-forest-50/90 text-deep-green border border-forest-100/90 shadow-[0_2px_8px_-3px_rgba(10,53,36,0.08)] hover:bg-forest-100/90 hover:border-forest-200',
        lime: 'gb-btn-sheen bg-gradient-to-b from-fresh-lime to-[#a2e262] text-deep-green font-bold shadow-[0_8px_22px_-8px_rgba(130,200,70,0.55),inset_0_1px_0_rgba(255,255,255,0.65)] hover:brightness-[1.03] hover:shadow-[0_14px_28px_-8px_rgba(110,185,50,0.6)]',
        outline:
          'bg-white/95 text-ink border border-border-strong shadow-[0_2px_8px_-4px_rgba(10,53,36,0.08)] hover:border-forest hover:text-forest hover:bg-forest-50/50 hover:shadow-[0_8px_20px_-8px_rgba(10,53,36,0.14)]',
        ghost: 'bg-transparent text-ink hover:bg-forest-50/90 hover:text-forest',
        destructive:
          'bg-gradient-to-b from-danger to-[#a92f28] text-white shadow-[0_6px_18px_-6px_rgba(198,61,53,0.45)] hover:brightness-105',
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
