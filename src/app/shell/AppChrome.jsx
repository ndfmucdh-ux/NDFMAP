import { Suspense } from 'react';
import { TenantProvider } from '@/context/TenantContext';
import { AudioPlayerProvider } from '@/context/AudioPlayerContext';
import PersistentAudioBar from '@/components/audio/PersistentAudioBar';
import FloatingGiveButton from '@/components/FloatingGiveButton';
import Breadcrumbs from '@/components/Breadcrumbs';
import InstallPrompt from '@/components/InstallPrompt';
import MobileTabBar from '@/components/MobileTabBar';
import MobileBackChevron from '@/components/MobileBackChevron';
import PageTransition from '@/components/PageTransition';
import GlobalPullToRefresh from '@/components/GlobalPullToRefresh';
import SwipeBackGuard from '@/components/SwipeBackGuard';
import SkipLink from '@/components/accessibility/SkipLink';
import RouteAnnouncer from '@/components/accessibility/RouteAnnouncer';
import RouteErrorBoundary from '@/components/shared/RouteErrorBoundary';
import ProductionGuard from '@/components/shared/ProductionGuard';
import AppRoutes from '@/app/routing/AppRoutes';
import RouteHealthCheck from '@/app/routing/RouteHealthCheck';
import AccessibilityAutoRepair from '@/app/forensics/AccessibilityAutoRepair';
import ProductionReadinessCheck from '@/app/forensics/ProductionReadinessCheck';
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
          <RouteHealthCheck />
          <AccessibilityAutoRepair />
          <ProductionReadinessCheck />
          <Breadcrumbs />
          <GlobalPullToRefresh />
          <main id="main-content" tabIndex={-1} className="min-h-screen focus:outline-none">
            <RouteErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <PageTransition>
                  <AppRoutes />
                </PageTransition>
              </Suspense>
            </RouteErrorBoundary>
          </main>
          <PersistentAudioBar />
          <FloatingGiveButton />
          <InstallPrompt />
          <MobileBackChevron />
          <MobileTabBar />
        </div>
      </AudioPlayerProvider>
    </TenantProvider>
  );
}