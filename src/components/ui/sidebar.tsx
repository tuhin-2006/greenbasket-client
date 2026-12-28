import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: string | number;
}

interface SidebarProps {
  brand?: ReactNode;
  items: SidebarNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  footer?: ReactNode;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  className?: string;
}

export function Sidebar({
  brand,
  items,
  activeId,
  onSelect,
  footer,
  mobileOpen = false,
  onCloseMobile,
  className,
}: SidebarProps) {
  const content = (
    <div className="flex h-full flex-col bg-deep-green text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>{brand}</div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-md p-1.5 text-white/75 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard navigation">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                onCloseMobile?.();
              }}
              className={cn(
                'flex w-full items-center justify-between rounded-[var(--radius-md)] px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer',
                active
                  ? 'bg-fresh-lime text-deep-green font-semibold shadow-sm'
                  : 'text-white/80 hover:bg-white/10 hover:text-white',
              )}
            >
              <span className="flex items-center gap-3">
                <span className="flex h-4 w-4 items-center justify-center">{item.icon}</span>
                {item.label}
              </span>
              {item.badge !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[11px] font-bold',
                    active ? 'bg-deep-green/15 text-deep-green' : 'bg-white/15 text-white',
                  )}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {footer && <div className="border-t border-white/10 p-4">{footer}</div>}
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          'hidden w-64 shrink-0 overflow-hidden rounded-[var(--radius-lg)] lg:block',
          className,
        )}
      >
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-deep-green/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-64 shadow-[var(--shadow-overlay)]">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
