import { MotionConfig } from 'motion/react';
import { AuthBootstrap } from '@/components/common/AuthBootstrap';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AppRoutes } from '@/routes';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <AuthBootstrap>
          <AppRoutes />
        </AuthBootstrap>
      </ErrorBoundary>
    </MotionConfig>
  );
}
