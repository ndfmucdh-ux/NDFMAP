# Clean Architecture Routing Refactor

## Goal
Improve structure without changing behavior by separating routing concerns into explicit layers.

## New folder structure

```txt
src/app/
  shell/
    AuthGate.jsx          # Auth/public-loading gate
    AppChrome.jsx         # Global app chrome and providers below auth
    PageLoader.jsx        # Route loading state
    ScrollToTop.jsx       # Scroll behavior
  routing/
    AppRoutes.jsx         # Route registration only
    RouteRenderer.jsx     # Route-to-page/redirect rendering only
    lazyPages.jsx         # Lazy page imports only
    routeDefinitions.js   # Single route source of truth
    pageCoverage.js       # Forensic route coverage derived from definitions
    RouteHealthCheck.jsx  # Development-only route diagnostics
  forensics/
    AccessibilityAutoRepair.jsx
    DiagnosticsLayer.jsx
    ProductionReadinessCheck.jsx
    componentCoverage.js
```

## Architecture description

### Before
Routing data was duplicated across multiple files:
- `AppRoutes.jsx` owned URL-to-page rendering.
- `routeMetadata.js` separately owned URL-to-title mapping.
- `pageCoverage.js` separately owned route audit metadata.

That coupling made the app fragile: adding, renaming, or removing a route required multiple manual edits.

### After
`app/routing/routeDefinitions.js` is the single route catalog.

Each route declares:
- `path` — URL path
- `page` — lazy page export name
- `title` — user-facing route title
- `domain` — architecture/audit grouping
- `redirectTo` — optional redirect target

Consumers now have one responsibility:
- `AppRoutes.jsx` renders routes from definitions.
- `routeMetadata.js` derives document/page titles from definitions.
- `pageCoverage.js` derives forensic coverage from definitions.
- `DiagnosticsLayer.jsx` isolates development-only forensic checks from the app shell.
- `RouteHealthCheck.jsx` validates route health in development only.

## Behavior
No routes, redirects, titles, lazy imports, auth behavior, providers, or app chrome behavior were intentionally changed.