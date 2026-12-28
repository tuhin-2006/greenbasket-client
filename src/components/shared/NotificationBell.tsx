import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { gbEase } from '@/constants/motion';
import { api, getApiErrorMessage } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { notify } from '@/utils/toast';

interface NotificationRow {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export function NotificationBell() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () =>
      (await api.get<{ data: NotificationRow[]; unreadCount: number }>('/notifications')).data,
    enabled: Boolean(user),
    retry: 0,
    refetchInterval: 45_000,
  });

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  if (!user) return null;

  const items = data?.data || [];
  const unreadCount = data?.unreadCount || 0;

  const markRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    } catch (err) {
      notify.error('Action failed', getApiErrorMessage(err));
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    } catch (err) {
      notify.error('Action failed', getApiErrorMessage(err));
    }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/notifications/${id}`);
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    } catch (err) {
      notify.error('Delete failed', getApiErrorMessage(err));
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications (${unreadCount} unread)`}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-white text-ink transition-all hover:border-forest hover:bg-forest-50 hover:text-forest cursor-pointer"
      >
        <Bell className="h-4.5 w-4.5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: gbEase }}
            className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-[var(--radius-lg)] border border-border-subtle bg-white shadow-[var(--shadow-card)]"
          >
            <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
              <p className="font-[var(--font-display)] text-sm font-bold text-deep-green">
                Notifications
              </p>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest hover:underline cursor-pointer"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-border-subtle">
              {items.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <Bell className="mx-auto h-6 w-6 text-muted-ink/60" />
                  <p className="mt-2 text-xs font-medium text-muted-ink">No notifications yet</p>
                </div>
              ) : (
                items.map((n) => (
                  <div
                    key={n._id}
                    className={`flex items-start justify-between gap-2 px-4 py-3 text-xs ${
                      n.isRead ? 'bg-white' : 'bg-forest-50/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => !n.isRead && markRead(n._id)}
                      className="flex-1 text-left cursor-pointer"
                    >
                      <p className="font-bold text-ink">{n.title}</p>
                      <p className="mt-0.5 text-muted-ink">{n.message}</p>
                      <p className="mt-1 text-[10px] text-muted-ink/80">
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(n._id)}
                      aria-label="Delete notification"
                      className="rounded p-1 text-muted-ink hover:bg-danger-soft hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
