import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const getMemorySnapshot = () => {
  const memory = performance?.memory;
  if (!memory) return null;

  return {
    usedMB: Math.round(memory.usedJSHeapSize / 1024 / 1024),
    totalMB: Math.round(memory.totalJSHeapSize / 1024 / 1024),
    limitMB: Math.round(memory.jsHeapSizeLimit / 1024 / 1024),
  };
};

const scheduleIdle = (callback) => {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(callback, { timeout: 1000 });
    return () => window.cancelIdleCallback(id);
  }

  const id = window.setTimeout(callback, 250);
  return () => window.clearTimeout(id);
};

export default function PerformanceForensicSweep() {
  const { pathname } = useLocation();

  useEffect(() => {
    const routeStart = performance.now();

    const cancel = scheduleIdle(() => {
      const main = document.getElementById('main-content');
      const nodeCount = main?.getElementsByTagName('*').length || 0;
      const imageCount = main?.getElementsByTagName('img').length || 0;
      const interactiveCount = main?.querySelectorAll('button, a[href], input, textarea, select, [role="button"]').length || 0;

      console.info('[PerformanceForensicSweep] Route snapshot:', {
        pathname,
        idleReadyMs: Math.round(performance.now() - routeStart),
        nodeCount,
        imageCount,
        interactiveCount,
        memory: getMemorySnapshot(),
      });
    });

    return cancel;
  }, [pathname]);

  return null;
}