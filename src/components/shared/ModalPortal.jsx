import { useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';

// Ref-counted page scroll lock so stacked overlays restore correctly.
let locks = 0;
let saved = null;

function lockScroll() {
  if (locks++ > 0) return;
  const html = document.documentElement;
  saved = { html: html.style.overflow, body: document.body.style.overflow };
  html.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
}

function unlockScroll() {
  if (--locks > 0 || !saved) return;
  document.documentElement.style.overflow = saved.html;
  document.body.style.overflow = saved.body;
  saved = null;
}

/**
 * Renders an overlay directly under <body>, so no animated/transformed ancestor
 * can pin it to the page instead of the viewport, and freezes the page behind it.
 */
export default function ModalPortal({ children, lock = true }) {
  useLayoutEffect(() => {
    if (!lock) return undefined;
    lockScroll();
    return unlockScroll;
  }, [lock]);
  return createPortal(children, document.body);
}