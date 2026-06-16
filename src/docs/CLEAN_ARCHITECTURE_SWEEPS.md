# Clean Architecture Forensic Passes

## New folder structure

```txt
src/app/
  providers/
    AppProviders.jsx        # Provider composition template; App.jsx keeps required platform auth wrapper
  routing/
    AppRoutes.jsx           # Route map only
    lazyPages.jsx           # Lazy page imports only
  shell/
    AppChrome.jsx           # Visual app shell and chrome
    AuthGate.jsx            # Auth/approval/loading state gate
    PageLoader.jsx          # Shared lazy-loading fallback
    ScrollToTop.jsx         # Route side-effect isolated
```

## Architecture description

The app root is now separated by responsibility:

- `App.jsx` is the composition root only.
- `App.jsx` keeps the required Base44 auth/router/provider contract, while provider composition is documented in `AppProviders` for future expansion.
- `AuthGate` owns auth readiness, pending approval, and registration edge states.
- `AppChrome` owns global UI chrome used across every page.
- `AppRoutes` owns the route table.
- `lazyPages` owns lazy imports and retry behavior.
- Existing pages keep their behavior unchanged.

This reduces coupling between routing, auth, global layout, lazy loading, and provider setup.

## Pass 1 — App root coupling

### Findings
- `App.jsx` mixed providers, auth state, loading UI, global chrome, lazy imports, and every route.
- The file was difficult to audit because unrelated concerns lived together.

### Fixes / implementations
- Preserved Base44-required provider composition in `App.jsx` and created `AppProviders` as the provider boundary template.
- Created `AuthGate` for auth and approval state.
- Created `AppChrome` for global shell UI.
- Reduced `App.jsx` to a small composition root.

## Pass 2 — Routing and lazy loading

### Findings
- Route definitions and page lazy imports were embedded in the root shell.
- Adding or auditing a route required touching the app root.

### Fixes / implementations
- Created `app/routing/lazyPages.jsx` for all lazy page imports.
- Created `app/routing/AppRoutes.jsx` for all registered routes.
- Preserved all route paths and redirects.

## Pass 3 — Cross-page production safety

### Findings
- Global route loading, error boundaries, production guard, route announcements, and page transitions were spread through root code.

### Fixes / implementations
- Kept all cross-page safety features active through `AppChrome`.
- Isolated `PageLoader` and `ScrollToTop` into dedicated shell utilities.
- Kept `RouteErrorBoundary`, `ProductionGuard`, `RouteAnnouncer`, and `SkipLink` applied to every route.

## Pass 4 — Modularity and future maintainability

### Findings
- The previous root architecture made future page additions risky because one file controlled too much.
- Shell behavior and page behavior were tightly coupled.

### Fixes / implementations
- Introduced a clear `app/` architecture layer.
- Kept page-level behavior unchanged while improving structure, including preserving the global chat widget at the root router level.
- Documented the new boundaries so future work follows the same pattern.

## Result

- Cleaner architecture.
- Lower coupling.
- Easier route audits.
- Easier provider/shell changes.
- Same user-facing behavior.