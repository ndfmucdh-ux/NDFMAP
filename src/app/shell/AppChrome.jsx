import { Suspense } from 'react';
import { TenantProvider } from '@/context/TenantContext';
import { AudioPlayerProvider } from '@/context/AudioPlayerContext';
import PageTransition from '@/components/PageTransition';
import SwipeBackGuard from '@/components/SwipeBackGuard';
import SkipLink from '@/components/accessibility/SkipLink';
import RouteAnnouncer from '@/components/accessibility/RouteAnnouncer';
import RouteErrorBoundary from '@/components/shared/RouteErrorBoundary';
import ProductionGuard from '@/components/shared/ProductionGuard';
import AppRoutes from '@/app/routing/AppRoutes';
import AccessibilityAutoRepair from '@/app/forensics/AccessibilityAutoRepair';
import DiagnosticsLayer from '@/app/forensics/DiagnosticsLayer';
import DeferredGlobalChrome from './DeferredGlobalChrome';
import PageLoader from './PageLoader';
import ScrollToTop from './ScrollToTop';

export default function AppChrome() {
  return (
    <TenantProvider>
      <AudioPlayerProvider>
        <div className="w-full min-h-screen bg-ndfm-dark animate-[fadeIn_0.15s_ease-out]">
          <SkipLink />
          <ProductionGuard />
          <SwipeBackGuard />
          <ScrollToTop />
          <RouteAnnouncer />
          <AccessibilityAutoRepair />
          <DiagnosticsLayer />
          <DeferredGlobalChrome placement="route" />
          <main id="main-content" tabIndex={-1} className="min-h-screen focus:outline-none">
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