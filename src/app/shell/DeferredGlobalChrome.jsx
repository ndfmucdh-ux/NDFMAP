import { Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { isCalmRoute } from '@/components/remodel/spaceRoutes';
import lazyWithRetry from '@/lib/lazyWithRetry';

const Breadcrumbs = lazyWithRetry(() => import('@/components/Breadcrumbs'));
const GlobalPullToRefresh = lazyWithRetry(() => import('@/components/GlobalPullToRefresh'));
const PersistentAudioBar = lazyWithRetry(() => import('@/components/audio/PersistentAudioBar'));
const FloatingGiveButton = lazyWithRetry(() => import('@/components/FloatingGiveButton'));
const InstallPrompt = lazyWithRetry(() => import('@/components/InstallPrompt'));
const MobileBackChevron = lazyWithRetry(() => import('@/components/MobileBackChevron'));
const MobileTabBar = lazyWithRetry(() => import('@/components/MobileTabBar'));

function RouteChrome() {
  return (
    <>
      <Breadcrumbs />
      <GlobalPullToRefresh />
    </>
  );
}

function PersistentChrome() {
  const isHome = isCalmRoute(useLocation().pathname);
  return (
    <>
      <PersistentAudioBar />
      {!isHome && <FloatingGiveButton />}
      <InstallPrompt />
      {!isHome && <MobileBackChevron />}
      <MobileTabBar />
    </>
  );
}

const scheduleIdle = (callback) => {
  let cancelled = false;
  const run = () => {
    if (!cancelled) callback();
  };

  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(run, { timeout: 1500 });
    return () => {
      cancelled = true;
      window.cancelIdleCallback(id);
    };
  }

  const id = window.setTimeout(run, 500);
  return () => {
    cancelled = true;
    window.clearTimeout(id);
  };
};

export default function DeferredGlobalChrome({ placement = 'persistent' }) {
  const [canLoad, setCanLoad] = useState(false);

  useEffect(() => scheduleIdle(() => setCanLoad(true)), []);

  if (!canLoad) return null;

  return (
    <Suspense fallback={null}>
      {placement === 'route' ? <RouteChrome /> : <PersistentChrome />}
    </Suspense>
  );
}