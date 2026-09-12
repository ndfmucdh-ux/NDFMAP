import { Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { isCalmRoute } from '@/components/remodel/spaceRoutes';
import lazyWithRetry from '@/lib/lazyWithRetry';
import { TenantProvider } from '@/context/TenantContext';
import { AudioPlayerProvider } from '@/context/AudioPlayerContext';
import PageTransition from '@/components/PageTransition';
import SwipeBackGuard from '@/components/SwipeBackGuard';
import SkipLink from '@/components/accessibility/SkipLink';
import RouteAnnouncer from '@/components/accessibility/RouteAnnouncer';
import RouteErrorBoundary from '@/components/shared/RouteErrorBoundary';
import ProductionGuard from '@/components/shared/ProductionGuard';
import AppRoutes from '@/app/routing/AppRoutes';
import DeferredGlobalChrome from './DeferredGlobalChrome';
import DeferredAccessibilityAutoRepair from './DeferredAccessibilityAutoRepair';
import PageLoader from './PageLoader';
import ScrollToTop from './ScrollToTop';

const DiagnosticsLayer = import.meta.env.DEV
  ? lazyWithRetry(() => import('@/app/forensics/DiagnosticsLayer'))
  : null;

export default function AppChrome() {
  const isCalmHome = isCalmRoute(useLocation().pathname);
  return (
    <TenantProvider>
      <AudioPlayerProvider>
        <div className={isCalmHome ? 'w-full min-h-screen no-global-pad bg-calm-bg' : 'w-full min-h-screen bg-ndfm-dark animate-[fadeIn_0.15s_ease-out]'}>
          <SkipLink />
          <ProductionGuard />
          <SwipeBackGuard />
          <ScrollToTop />
          <RouteAnnouncer />
          <DeferredAccessibilityAutoRepair />
          {DiagnosticsLayer && (
            <Suspense fallback={null}>
              <DiagnosticsLayer />
            </Suspense>
          )}
          <DeferredGlobalChrome placement="route" />
          <main id="main-content" tabIndex={-1} className={isCalmHome ? 'min-h-screen no-global-pad bg-calm-bg focus:outline-none' : 'min-h-screen focus:outline-none'}>
            <RouteErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <PageTransition>
                  <AppRoutes />
                </PageTransition>
              </Suspense>
            </RouteErrorBoundary>
          </main>
          <DeferredGlobalChrome />
        </div>
      </AudioPlayerProvider>
    </TenantProvider>
  );
}