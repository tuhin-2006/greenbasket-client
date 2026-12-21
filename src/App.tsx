import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AppRoutes } from '@/routes';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <AppRoutes />
      </ErrorBoundary>
    </MotionConfig>
  );
}
