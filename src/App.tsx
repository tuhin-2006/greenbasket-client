import { MotionConfig } from 'motion/react';
import DesignSystemPage from './pages/public/DesignSystemPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <DesignSystemPage />
    </MotionConfig>
  );
}
