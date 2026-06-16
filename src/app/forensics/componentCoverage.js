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
  'Route definitions, titles, domains, and lazy page exports are validated in development.',
  'Every routed page receives a development performance snapshot for DOM size, interactive density, images, and memory where available.',
  'Rendered pages are checked in development for duplicate IDs.',
  'Rendered buttons and links are checked in development for accessible names.',
  'Rendered images are checked in development for alt text or decorative intent.',
  'Main landmark and skip-link wiring remain present across the app.',
  'Base44 Payments checkout works for public users and lets checkout collect customer details.',
  'Base44 Payments webhook persistence fails loudly so provider retries can recover failed writes.',
];