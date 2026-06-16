import { Suspense } from 'react';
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
  return (
    <>
      <PersistentAudioBar />
      <FloatingGiveButton />
      <InstallPrompt />
      <MobileBackChevron />
      <MobileTabBar />
    </>
  );
}

export default function DeferredGlobalChrome({ placement = 'persistent' }) {
  return (
    <Suspense fallback={null}>
      {placement === 'route' ? <RouteChrome /> : <PersistentChrome />}
    </Suspense>
  );
}