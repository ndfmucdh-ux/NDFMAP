import { Suspense, useEffect, useState } from 'react';
import lazyWithRetry from '@/lib/lazyWithRetry';

const ChatWidget = lazyWithRetry(() => import('@/components/ChatWidget'));

const scheduleIdle = (callback) => {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(callback, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }

  const id = window.setTimeout(callback, 800);
  return () => window.clearTimeout(id);
};

export default function DeferredChatWidget() {
  const [canLoad, setCanLoad] = useState(false);

  useEffect(() => scheduleIdle(() => setCanLoad(true)), []);

  if (!canLoad) return null;

  return (
    <Suspense fallback={null}>
      <ChatWidget />
    </Suspense>
  );
}