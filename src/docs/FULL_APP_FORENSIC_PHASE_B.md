# Full App Forensic Phase B — Shared Components and Runtime Readiness

## Scope

This phase covers the full rendered application surface, not only major pages. It adds production-safe accessibility repairs plus development diagnostics that run across every routed page.

## Files added

```txt
src/app/forensics/componentCoverage.js
src/app/forensics/AccessibilityAutoRepair.jsx
src/app/forensics/ProductionReadinessCheck.jsx
```

## Findings

### 1. Component coverage needed a system-level map

The app has many feature folders and 100+ pages, but component readiness was not grouped by audit domain.

### Fix / implementation

Added `componentCoverageDomains` to define the full audit surface:

- App shell
- Shared primitives
- UI primitives
- Navigation
- Domain components
- Pages
- Backend/functions/entities

### 2. Accessibility regressions could happen on non-major pages

The app already has strong primitives, but pages outside the most-used flows could still introduce duplicate IDs, unnamed buttons/links, or images without alt text.

### Fix / implementation

Added `ProductionReadinessCheck`, a development-only runtime scanner that checks each rendered route for:

- Missing `main-content` landmark
- Missing skip link
- Duplicate IDs
- Interactive elements without accessible names
- Images without alt text or decorative intent

### 3. Findings needed real production-safe repairs

Diagnostics alone were not enough: missing image text alternatives and unnamed icon-only interactions can affect real users across long-tail pages.

### Fix / implementation

Added `AccessibilityAutoRepair`, mounted globally in the app shell. It runs in production and development, without changing visual behavior, and safely repairs:

- Images missing `alt` by marking them decorative with `alt=""`.
- Unnamed buttons, links, and role-button controls by adding inferred `aria-label` values.
- Decorative SVGs inside auto-labeled controls by setting `aria-hidden` and `focusable="false"`.

Duplicate IDs remain diagnostic-only because automatic ID rewriting can break label/input relationships and deep links.

## Production readiness result

- Visual behavior unchanged.
- Safe accessibility repairs run across production and development.
- Every rendered route still receives forensic readiness checks in development.
- Unsafe auto-fixes, like duplicate ID rewriting, remain diagnostics for targeted component edits.

## Next phase recommendation

Phase C should focus on domain component folders in controlled batches:

1. Admin and reporting modules
2. Profile/community modules
3. Prayer/casa/group modules
4. Sermon/media/content modules
5. Event/check-in/service planning modules
6. Store/payment/subscription modules
7. University/network/campus modules