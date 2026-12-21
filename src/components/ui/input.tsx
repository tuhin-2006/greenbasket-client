import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, leftIcon, rightIcon, id, type = 'text', ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-ink"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3.5 flex items-center text-muted-ink">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={type}
            aria-invalid={Boolean(error)}
            className={cn(
              'h-11 w-full rounded-[var(--radius-md)] border bg-white px-3.5 text-sm text-ink placeholder:text-muted-ink/80 transition-all duration-150',
              'border-border-strong hover:border-forest/50 focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15',
              'disabled:cursor-not-allowed disabled:bg-cream-dark disabled:opacity-60',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              error && 'border-danger focus:border-danger focus:ring-danger/15',
              className,
            )}
            {...props}
          />
          {rightIcon && (
            <span className="absolute right-3.5 flex items-center text-muted-ink">
              {rightIcon}
            </span>
          )}
        </div>
        {error ? (
          <p className="text-xs font-medium text-danger" role="alert">
            {error}
          </p>
        ) : (
          helperText && <p className="text-xs text-muted-ink">{helperText}</p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
