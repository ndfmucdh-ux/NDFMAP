import { useEffect } from 'react';
import { routedPageCoverage, passFiveCoverageSummary } from './pageCoverage';

export default function RouteHealthCheck() {
  useEffect(() => {
    if (!import.meta.env.DEV) return;

    const paths = new Set();
    const duplicates = [];

    for (const route of routedPageCoverage) {
      if (paths.has(route.path)) duplicates.push(route.path);
      paths.add(route.path);
    }

    if (duplicates.length > 0) {
      console.warn('[RouteHealthCheck] Duplicate routes detected:', duplicates);
    }

    console.info('[RouteHealthCheck] Pass 5 routed page coverage:', passFiveCoverageSummary);
  }, []);

  return null;
}