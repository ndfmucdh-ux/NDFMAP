import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { componentCoverageDomains, productionReadinessChecklist } from './componentCoverage';

const getAccessibleName = (element) => {
  const ariaLabel = element.getAttribute('aria-label');
  const ariaLabelledBy = element.getAttribute('aria-labelledby');
  const title = element.getAttribute('title');
  const text = element.textContent?.trim();

  if (ariaLabel) return ariaLabel.trim();
  if (title) return title.trim();
  if (text) return text;
  if (ariaLabelledBy) {
    return ariaLabelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent?.trim())
      .filter(Boolean)
      .join(' ');
  }
  return '';
};

const collectDuplicateIds = () => {
  const ids = new Map();
  document.querySelectorAll('[id]').forEach((element) => {
    const id = element.id;
    ids.set(id, (ids.get(id) || 0) + 1);
  });
  return [...ids.entries()].filter(([, count]) => count > 1).map(([id, count]) => ({ id, count }));
};

const collectUnnamedInteractiveElements = () => {
  return [...document.querySelectorAll('button, a[href], [role="button"]')]
    .filter((element) => !element.closest('[aria-hidden="true"]'))
    .filter((element) => !getAccessibleName(element))
    .slice(0, 20)
    .map((element) => element.outerHTML.slice(0, 180));
};

const collectImagesWithoutTextAlternative = () => {
  return [...document.querySelectorAll('img')]
    .filter((img) => !img.closest('[aria-hidden="true"]'))
    .filter((img) => img.getAttribute('role') !== 'presentation')
    .filter((img) => img.getAttribute('alt') === null)
    .slice(0, 20)
    .map((img) => img.outerHTML.slice(0, 180));
};

export default function ProductionReadinessCheck() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!import.meta.env.DEV) return;

    const timer = window.setTimeout(() => {
      const missingMain = !document.getElementById('main-content');
      const missingSkipLink = !document.querySelector('a[href="#main-content"]');
      const duplicateIds = collectDuplicateIds();
      const unnamedInteractive = collectUnnamedInteractiveElements();
      const imagesWithoutAlt = collectImagesWithoutTextAlternative();

      const findings = {
        pathname,
        missingMain,
        missingSkipLink,
        duplicateIds,
        unnamedInteractive,
        imagesWithoutAlt,
      };

      if (missingMain || missingSkipLink || duplicateIds.length || unnamedInteractive.length || imagesWithoutAlt.length) {
        console.warn('[ProductionReadinessCheck] Findings for rendered route:', findings);
      }

      console.info('[ProductionReadinessCheck] Full-app forensic domains:', componentCoverageDomains);
      console.info('[ProductionReadinessCheck] Checklist:', productionReadinessChecklist);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}