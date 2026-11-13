import { useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { lockScroll } from '@/lib/scrollLock';

/**
 * Renders an overlay directly under <body>, so no animated/transformed ancestor
 * can pin it to the page instead of the viewport, and freezes the page behind it.
 */
export default function ModalPortal({ children, lock = true }) {
  useLayoutEffect(() => {
    if (!lock) return undefined;
    return lockScroll();
  }, [lock]);
  return createPortal(children, document.body);
}