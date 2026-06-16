import { useEffect } from 'react';
import { routedPageCoverage, passFiveCoverageSummary } from './pageCoverage';
import { routeDefinitions } from './routeDefinitions';
import * as Pages from './lazyPages';

const collectRouteFindings = () => {
  const paths = new Set();
  const duplicates = [];
  const missingPages = [];
  const missingMetadata = [];

  for (const route of routeDefinitions) {
    if (paths.has(route.path)) duplicates.push(route.path);
    paths.add(route.path);

    if (!route.redirectTo && !Pages[route.page]) missingPages.push({ path: route.path, page: route.page });
    if (!route.title || !route.domain) missingMetadata.push(route.path);
  }

  return { duplicates, missingPages, missingMetadata };
};

export default function RouteHealthCheck() {
  useEffect(() => {
    if (!import.meta.env.DEV) return;

    const findings = collectRouteFindings();
    const hasFindings = findings.duplicates.length || findings.missingPages.length || findings.missingMetadata.length;

    if (hasFindings) {
      console.warn('[RouteHealthCheck] Route launch findings:', findings);
    }

    console.info('[RouteHealthCheck] Routed page coverage:', routedPageCoverage);
    console.info('[RouteHealthCheck] Production coverage summary:', passFiveCoverageSummary);
  }, []);

  return null;
}