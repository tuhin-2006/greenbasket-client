import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { gbEase } from '@/constants/motion';

export interface DropdownItem {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  danger?: boolean;
  dividerAbove?: boolean;
}

interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
  className?: string;
}

export function Dropdown({ trigger, items, align = 'right', className }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={cn('relative inline-block', className)}>
      <div
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {trigger}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: gbEase }}
            role="menu"
            className={cn(
              'absolute z-40 mt-2 min-w-[200px] overflow-hidden rounded-[var(--radius-md)] border border-border-subtle bg-white p-1.5 shadow-[var(--shadow-card)]',
              align === 'right' ? 'right-0' : 'left-0',
            )}
          >
            {items.map((item, idx) => (
              <div key={`${item.label}-${idx}`}>
                {item.dividerAbove && <div className="my-1.5 h-px bg-border-subtle" />}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    item.onClick();
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer',
                    item.danger
                      ? 'text-danger hover:bg-danger-soft'
                      : 'text-ink hover:bg-forest-50 hover:text-forest',
                  )}
                >
                  {item.icon && (
                    <span className="flex h-4 w-4 items-center justify-center">{item.icon}</span>
                  )}
                  {item.label}
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
