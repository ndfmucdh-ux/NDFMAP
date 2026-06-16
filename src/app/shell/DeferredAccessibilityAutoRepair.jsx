import { Suspense, useEffect, useState } from 'react';
import lazyWithRetry from '@/lib/lazyWithRetry';

const AccessibilityAutoRepair = lazyWithRetry(() => import('@/app/forensics/AccessibilityAutoRepair'));

const scheduleIdle = (callback) => {
  let cancelled = false;
  const run = () => {
    if (!cancelled) callback();
  };

  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(run, { timeout: 1800 });
    return () => {
      cancelled = true;
      window.cancelIdleCallback(id);
    };
  }

  const id = window.setTimeout(run, 700);
  return () => {
    cancelled = true;
    window.clearTimeout(id);
  };
};

export default function DeferredAccessibilityAutoRepair() {
  const [canLoad, setCanLoad] = useState(false);

  useEffect(() => scheduleIdle(() => setCanLoad(true)), []);

  if (!canLoad) return null;

  return (
    <Suspense fallback={null}>
      <AccessibilityAutoRepair />
    </Suspense>
  );
}