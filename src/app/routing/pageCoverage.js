import { routeDefinitions } from './routeDefinitions';

export const routedPageCoverage = routeDefinitions.map(({ path, page, redirectTo, domain }) => ({
  path,
  page: page || `Navigate:${redirectTo}`,
  domain,
}));

export const passFiveCoverageSummary = routedPageCoverage.reduce(
  (summary, route) => {
    summary.total += 1;
    summary.byDomain[route.domain] = (summary.byDomain[route.domain] || 0) + 1;
    return summary;
  },
  { total: 0, byDomain: {} }
);