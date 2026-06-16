# Full App Forensic Pass 5 — Production Readiness

## Scope

This pass extends the previous clean-architecture work beyond major pages by treating the app as a full system: root shell, routed pages, cross-page chrome, route health, loading/error states, and long-term maintainability.

## Coverage inventory

A routed-page coverage registry was added at:

```txt
src/app/routing/pageCoverage.js
```

It records every currently registered route, page component, and domain area. This gives the app a concrete audit surface instead of relying on memory or only reviewing major pages.

## Implementation added

```txt
src/app/routing/pageCoverage.js      # Full routed-page inventory and domain coverage summary
src/app/routing/RouteHealthCheck.jsx # Dev-only duplicate-route and coverage diagnostics
```

## Findings

### 1. Full-app coverage was implicit

Routes existed in code, but there was no separate page inventory to prove coverage across 100+ routed surfaces.

### Fix

Added `routedPageCoverage`, a production-safe inventory of all registered app routes and pages.

### 2. Route health was manual

Duplicate route paths or accidental route drift could only be noticed visually or during runtime navigation.

### Fix

Added a dev-only `RouteHealthCheck` component that reports duplicate paths and coverage totals without affecting production behavior.

### 3. Architecture needed stronger audit boundaries

Routing, page imports, app shell, auth gate, and coverage checks need to be independently auditable as the app continues growing.

### Fix

The app now has separated architecture boundaries:

- `app/shell` for shell/UI chrome
- `app/routing` for routes/imports/coverage
- `app/providers` for provider boundaries
- `docs` for forensic findings and implementation notes

## Production readiness improvements

- Keeps behavior unchanged.
- Adds no runtime cost in production for health diagnostics.
- Gives future passes a complete route inventory.
- Makes route drift and duplicate path issues easier to detect.
- Supports phased auditing across all pages and code domains.

## Phase plan for full app/code coverage

### Phase A — App shell and route surface

Status: implemented.

- Root composition
- Auth gate
- Global chrome
- Lazy routes
- Route inventory
- Route diagnostics

### Phase B — Shared components and UI primitives

Status: implemented. See `docs/FULL_APP_FORENSIC_PHASE_B.md`.

Implemented coverage:

- Full component audit domain inventory
- Dev-only rendered-route readiness checks
- Duplicate ID diagnostics
- Accessible-name diagnostics for buttons/links
- Image alt-text diagnostics
- Main landmark and skip-link diagnostics

### Phase C — Domain components

Next phase should cover:

- Admin modules
- Profile modules
- Sermon/media modules
- Prayer modules
- Casa/group modules
- Event/check-in modules
- Store/payment modules
- University/network modules

### Phase D — Pages

Next phase should audit every page by domain group, using `pageCoverage.js` as the source of truth.

### Phase E — Backend/functions/entities

Next phase should cover:

- Function auth and role boundaries
- Scheduled automation token use
- Entity RLS consistency
- Payment/webhook reliability
- External connector safety

## Result

Pass 5 establishes full-app coverage infrastructure and a forensic workflow so the remaining 100+ pages/components can be audited in controlled production-safe phases without changing behavior.