import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const hasAccessibleName = (element) => {
  const ariaLabel = element.getAttribute('aria-label')?.trim();
  const title = element.getAttribute('title')?.trim();
  const text = element.textContent?.trim();
  const labelledBy = element.getAttribute('aria-labelledby');

  if (ariaLabel || title || text) return true;
  if (!labelledBy) return false;

  return labelledBy
    .split(/\s+/)
    .some((id) => document.getElementById(id)?.textContent?.trim());
};

const inferInteractiveLabel = (element) => {
  if (element.matches('a[href]')) {
    const href = element.getAttribute('href') || '';
    if (href.startsWith('mailto:')) return 'Enviar email';
    if (href.startsWith('tel:')) return 'Llamar';
    if (element.getAttribute('target') === '_blank') return 'Abrir enlace externo';
    return 'Abrir enlace';
  }

  if (element.matches('button')) {
    const type = element.getAttribute('type');
    if (type === 'submit') return 'Enviar';
    if (type === 'reset') return 'Restablecer';
    return element.getAttribute('data-label') || element.getAttribute('name') || 'Acción';
  }

  return element.getAttribute('data-label') || 'Acción';
};

const getMatchingElements = (root, selector) => {
  const matches = [];
  if (root.matches?.(selector)) matches.push(root);
  root.querySelectorAll?.(selector).forEach((element) => matches.push(element));
  return matches;
};

const repairImages = (root = document) => {
  getMatchingElements(root, 'img').forEach((img) => {
    if (img.hasAttribute('alt')) return;
    if (img.closest('[aria-hidden="true"]')) return;

    img.setAttribute('alt', '');
    img.setAttribute('data-a11y-auto-alt', 'true');
  });
};

const repairInteractiveElements = (root = document) => {
  getMatchingElements(root, 'button, a[href], [role="button"]').forEach((element) => {
    if (element.closest('[aria-hidden="true"]')) return;
    if (hasAccessibleName(element)) return;

    element.setAttribute('aria-label', inferInteractiveLabel(element));
    element.setAttribute('data-a11y-auto-label', 'true');

    element.querySelectorAll('svg:not([role]):not([aria-label])').forEach((svg) => {
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
    });
  });
};

const runRepairs = () => {
  repairImages();
  repairInteractiveElements();
};

const scheduleIdleWork = (callback) => {
  if ('requestIdleCallback' in window) {
    const idleId = window.requestIdleCallback(callback, { timeout: 500 });
    return () => window.cancelIdleCallback(idleId);
  }

  const timeoutId = window.setTimeout(callback, 120);
  return () => window.clearTimeout(timeoutId);
};

export default function AccessibilityAutoRepair() {
  const { pathname } = useLocation();

  useEffect(() => {
    const pendingRoots = new Set();
    let frame = null;
    let cancelIdle = null;

    const flushRepairs = () => {
      frame = null;
      cancelIdle = null;

      if (pendingRoots.size === 0) {
        runRepairs();
        return;
      }

      pendingRoots.forEach((root) => {
        repairImages(root);
        repairInteractiveElements(root);
      });
      pendingRoots.clear();
    };

    const scheduleRepair = (root = document) => {
      pendingRoots.add(root);
      if (frame === null && cancelIdle === null) {
        cancelIdle = scheduleIdleWork(() => {
          frame = window.requestAnimationFrame(flushRepairs);
        });
      }
    };

    scheduleRepair(document.getElementById('main-content') || document);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            scheduleRepair(node);
          }
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (cancelIdle) cancelIdle();
      if (frame !== null) window.cancelAnimationFrame(frame);
      pendingRoots.clear();
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}