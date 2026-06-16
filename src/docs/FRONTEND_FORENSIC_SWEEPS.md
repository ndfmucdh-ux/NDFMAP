# Frontend Forensic Sweeps

## Sweep 1 — Component Architecture
- Root app shell now provides shared accessibility primitives to every registered route.
- Reusable `PageState` standardizes loading, empty, and error states.
- `RouteErrorBoundary` resets per path and prevents one broken page from blanking the app.
- `routeMetadata` centralizes route labels for page titles, announcements, and 404 copy.

## Sweep 2 — Accessibility
- `SkipLink` lets keyboard and screen-reader users jump directly to page content.
- `RouteAnnouncer` announces route changes and updates document titles.
- Root content is wrapped in a focusable `main` landmark.
- Buttons now have stronger keyboard focus states and safer default behavior.

## Sweep 3 — Production Readiness
- Lazy-route loading uses an accessible status region.
- `lazyWithRetry` retries transient route chunk failures before showing the route error fallback.
- Page crashes show a recoverable error state with refresh and home actions.
- The 404 page is branded, accessible, localized, and no longer depends on auth calls.
- Global focus-visible styles are consistent across links, buttons, form controls, and custom interactive elements.

## Sweep 4 — Third Forensic Pass
- Added `ProductionGuard` for global unhandled runtime error logging and an accessible offline status banner.
- Hardened React Query defaults to avoid retrying expected 4xx errors while still retrying transient/server failures.
- Disabled mutation retries to prevent accidental duplicate writes in forms, payments, check-ins, and admin actions.
- Restored user zoom by removing `user-scalable=no` from the viewport meta tag.
- Added production mobile metadata: theme color, dark color scheme, and telephone auto-detection control.
- Fixed toast dismissal, automatic removal, and reduced toast queue/removal timings so notifications do not pile up in production.
- Localized shared loading, empty, 404, route announcement, and crash fallback text.

## Sweep 4 — Responsive & Edge Cases
- Shared states use responsive width, readable text wrapping, and mobile-friendly touch targets.
- Route-level fallback prevents white screens from failed lazy chunks.

## Props Design

### `PageState`
```jsx
<PageState
  state="loading | empty | error"
  title="Optional title"
  description="Helpful message"
  actionLabel="Retry"
  onAction={handleRetry}
  headingLevel={2}
  className="optional classes"
>
  Optional secondary actions or custom content
</PageState>
```

## Usage Examples

### Loading
```jsx
if (isLoading) return <PageState state="loading" title="Loading events…" />;
```

### Empty
```jsx
if (!items.length) {
  return (
    <PageState
      state="empty"
      title="No events yet"
      description="Create the first event to start building your calendar."
      actionLabel="Create Event"
      onAction={() => setOpen(true)}
    />
  );
}
```

### Error
```jsx
if (error) {
  return (
    <PageState
      state="error"
      title="Couldn’t load records"
      description="Check your connection and try again."
      actionLabel="Try Again"
      onAction={refetch}
    />
  );
}