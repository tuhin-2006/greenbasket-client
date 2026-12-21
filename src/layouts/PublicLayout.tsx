import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PageTransition } from '@/components/common/PageTransition';
import { AiAssistantWidget } from '@/components/shared/AiAssistantWidget';

export function PublicLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-warm-cream text-ink">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
      <AiAssistantWidget />
    </div>
  );
}
