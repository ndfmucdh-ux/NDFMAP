# Performance Forensic Sweeps — Whole App

## Sweep 1 — Boot bundle and global shell
**Finding:** Non-critical global widgets were imported eagerly into the app shell and root app, increasing initial JavaScript parsing before any route rendered.

**Implemented fixes:**
- Deferred `ChatWidget` through `app/shell/DeferredChatWidget.jsx` so it loads after initial page rendering.
- Created `app/shell/DeferredGlobalChrome.jsx` with idle-time loading for non-critical global UI.
- Deferred global widgets:
  - breadcrumbs
  - pull-to-refresh
  - persistent audio bar
  - give button
  - install prompt
  - mobile back affordance
  - mobile tab bar

**Result:** Faster first route startup, lower initial parse/execute cost, and reduced memory pressure for every page.

## Sweep 2 — Route/runtime rendering
**Finding:** All routed pages already use lazy loading, but app-wide route safety and page-level profiling needed to apply consistently to every route.

**Implemented fixes:**
- Preserved the clean route architecture:
  - `routeDefinitions.js` = source of truth
  - `AppRoutes.jsx` = route registration
  - `RouteRenderer.jsx` = page/redirect rendering
- Added `app/forensics/PerformanceForensicSweep.jsx` for dev-only route snapshots:
  - route idle readiness time
  - DOM node count
  - image count
  - interactive element count
  - JS heap snapshot where supported

**Result:** Every page can now be profiled consistently during development without adding production overhead.

## Sweep 3 — Data-cache memory and scalability
**Finding:** Query cache defaults could keep unused data longer than needed and trigger extra mount refetches during large navigation sessions.

**Implemented fixes in `lib/query-client.js`:**
- `refetchOnWindowFocus: false`
- `refetchOnMount: false`
- bounded retry behavior
- `staleTime: 5 minutes`
- `gcTime: 5 minutes`
- `structuralSharing: true`

**Result:** Less network churn, fewer unnecessary renders, better cache reuse, and tighter memory retention across the full app.

## Sweep 4 — DOM observer and accessibility repair overhead
**Finding:** Global DOM repair logic can become expensive on dynamic pages with frequent inserts.

**Implemented fixes in `AccessibilityAutoRepair.jsx`:**
- Batched mutation repairs.
- Deferred global scans with `requestIdleCallback` where available.
- Coalesced DOM work into one animation-frame flush.
- Preserved cleanup for idle callbacks, animation frames, and observers.

**Result:** Lower layout pressure, fewer repeated DOM scans, smoother dynamic routes, and retained accessibility safeguards.

## Optimization strategy applied app-wide
- Shift non-critical UI out of the startup path.
- Keep all routes lazy-loaded.
- Reduce redundant refetches and cache memory retention.
- Batch DOM work instead of reacting synchronously to every mutation.
- Keep performance diagnostics development-only and lazy-loaded so they are excluded from the production critical path.

## Production debugging sweep
**Root causes found and fixed:**
- Route error boundaries only reset on path changes, so query-driven pages could remain stuck in an error state after the URL changed.
- Scroll restoration ignored query changes, causing stale scroll positions on same-page routed views.
- Toast listeners were re-subscribed on every toast state change, creating unnecessary render churn.
- Deferred idle loaders could call state updates after unmount in edge navigation races.

**Production outcome**
These changes apply globally across the app shell and all routed pages, improving speed, memory usage, scalability, long-session performance, and route recovery without intentionally changing user-facing behavior.