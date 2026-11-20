import { Suspense, useLayoutEffect } from 'react';
import { applyTheme, initialTheme } from '@/components/home/ThemeToggle';
import { useLocation } from 'react-router-dom';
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
import DesktopSideNav from '@/components/navigation/DesktopSideNav';
import ScrollToTop from './ScrollToTop';
import LiveTranslator from '@/components/i18n/LiveTranslator';
import CalmHomeHeader from '@/components/home/CalmHomeHeader';

// Home draws its own floating header; sign-in screens have no app bar.
const HEADERLESS = ['/home', '/login', '/register', '/forgot-password', '/reset-password', '/onboarding', '/unsubscribe'];

const DiagnosticsLayer = import.meta.env.DEV
  ? lazyWithRetry(() => import('@/app/forensics/DiagnosticsLayer'))
  : null;

export default function AppChrome() {
  const pathname = useLocation().pathname;
  const isLanding = pathname === '/';
  const showHeader = !isLanding && !HEADERLESS.includes(pathname);
  // Keep the page surface (html bg, status-bar colour) in sync with landing vs app.
  useLayoutEffect(() => { applyTheme(initialTheme()); }, [isLanding]);
  return (
    <TenantProvider>
      <AudioPlayerProvider>
        <div className={isLanding ? 'w-full no-global-pad bg-ndfm-dark' : 'global-remodel w-full min-h-screen no-global-pad bg-calm-bg lg:pl-56'}>
          {!isLanding && <DesktopSideNav />}
          <SkipLink />
          <ProductionGuard />
          <SwipeBackGuard />
          <ScrollToTop />
          <RouteAnnouncer />
          <LiveTranslator />
          <DeferredAccessibilityAutoRepair />
          {DiagnosticsLayer && (
            <Suspense fallback={null}>
              <DiagnosticsLayer />
            </Suspense>
          )}
          {showHeader && <CalmHomeHeader />}
          {!isLanding && <DeferredGlobalChrome placement="route" />}
          <main id="main-content" tabIndex={-1} className={isLanding ? 'no-global-pad bg-ndfm-dark focus:outline-none' : 'min-h-screen no-global-pad bg-calm-bg focus:outline-none'}>
            <RouteErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <PageTransition>
                  <AppRoutes />
                </PageTransition>
              </Suspense>
            </RouteErrorBoundary>
          </main>
          {!isLanding && <DeferredGlobalChrome />}
        </div>
      </AudioPlayerProvider>
    </TenantProvider>
  );
}