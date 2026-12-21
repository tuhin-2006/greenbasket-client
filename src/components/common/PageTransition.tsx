import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { gbEase } from '@/constants/motion';

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export function PageTransition({ children, className }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.28, ease: gbEase }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
