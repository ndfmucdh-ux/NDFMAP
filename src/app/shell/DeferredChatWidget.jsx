import { Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import lazyWithRetry from '@/lib/lazyWithRetry';

const ChatWidget = lazyWithRetry(() => import('@/components/ChatWidget'));

const scheduleIdle = (callback) => {
  let cancelled = false;
  const run = () => {
    if (!cancelled) callback();
  };

  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(run, { timeout: 2000 });
    return () => {
      cancelled = true;
      window.cancelIdleCallback(id);
    };
  }

  const id = window.setTimeout(run, 800);
  return () => {
    cancelled = true;
    window.clearTimeout(id);
  };
};

export default function DeferredChatWidget() {
  const { pathname } = useLocation();
  const [canLoad, setCanLoad] = useState(false);

  useEffect(() => scheduleIdle(() => setCanLoad(true)), []);

  if (!canLoad || pathname === '/') return null;

  return (
    <Suspense fallback={null}>
      <ChatWidget />
    </Suspense>
  );
}