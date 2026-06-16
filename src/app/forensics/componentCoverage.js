export const componentCoverageDomains = [
  {
    domain: 'app-shell',
    scope: 'Global shell, providers, router, route transitions, mobile chrome, persistent widgets',
    paths: ['app/shell', 'app/routing', 'App.jsx'],
  },
  {
    domain: 'shared-primitives',
    scope: 'Reusable states, cards, heroes, production guards, route boundaries',
    paths: ['components/shared'],
  },
  {
    domain: 'ui-primitives',
    scope: 'Base shadcn/ui components used across the whole app',
    paths: ['components/ui'],
  },
  {
    domain: 'navigation',
    scope: 'Desktop/mobile nav, breadcrumbs, tab bars, search, modals, back affordances',
    paths: ['components/Nav', 'components/MobileTabBar', 'components/MobileHeader', 'components/Breadcrumbs'],
  },
  {
    domain: 'domain-components',
    scope: 'Feature modules for admin, profile, sermon, prayer, casas, events, store, university, people, service planning',
    paths: ['components/admin', 'components/profile', 'components/sermon', 'components/oracion', 'components/casas', 'components/events', 'components/store', 'components/university'],
  },
  {
    domain: 'pages',
    scope: 'All routed page components tracked by app/routing/pageCoverage.js',
    paths: ['pages'],
  },
  {
    domain: 'backend',
    scope: 'Backend functions, entity schemas, automations, connector integrations',
    paths: ['functions', 'entities'],
  },
];

export const productionReadinessChecklist = [
  'Every route remains behind the shared shell safety layer.',
  'Every route has route-level error recovery.',
  'Every route has accessible loading behavior during lazy loading.',
  'Rendered pages are checked in development for duplicate IDs.',
  'Rendered buttons and links are checked in development for accessible names.',
  'Rendered images are checked in development for alt text or decorative intent.',
  'Route definitions are checked in development for duplicates, missing pages, and broken redirects.',
  'Global accessibility repairs are batched to avoid excessive DOM work on dynamic pages.',
  'Main landmark and skip-link wiring remain present across the app.',
];