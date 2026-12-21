import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
  fullScreen?: boolean;
}

export function LoadingScreen({
  message = 'Fresh groceries are on their way...',
  fullScreen = true,
}: LoadingScreenProps) {
  return (
    <div
      className={
        fullScreen
          ? 'flex min-h-screen flex-col items-center justify-center bg-warm-cream px-4'
          : 'flex min-h-[320px] flex-col items-center justify-center px-4 py-12'
      }
      role="status"
      aria-live="polite"
    >
      <motion.div
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest text-fresh-lime shadow-[var(--shadow-card)]"
      >
        <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
      </motion.div>
      <p className="mt-4 font-[var(--font-display)] text-sm font-semibold text-deep-green">
        GreenBasket
      </p>
      <p className="mt-1 text-xs text-muted-ink">{message}</p>
    </div>
  );
}
