# Batch shared-i18n-01 — reactive ES/EN foundations + mounted shared chrome

Scope: Nación de Fe Michigan Campus only. One bounded batch. No publishing, no data edits, no calendar changes, no framework upgrades, no palette redesign, no sweeping page migration. Prior batch `home-branding-01` fixes were inspected and preserved.

---

## A. Executed commands and their output

| Command / run | Output |
| --- | --- |
| Repository source scan of `src/**` for `TreeWalker`, `MutationObserver`, `__i18nOrig`, `translateBatch`, `TranslationCache`, `google_translate` | One match only: `src/app/forensics/AccessibilityAutoRepair.jsx :: MutationObserver` (accessibility auto-repair, not translation). No TreeWalker, no `__i18nOrig`, no client `translateBatch` call. |
| `getRemediationReport` backend invocation as the app builder (admin role) | HTTP 200, sanitized report body returned. |

**No build, type-check, lint, unit-test or browser run was executed in this batch** — no such command channel was available here. Nothing below is claimed as passing those.

## B. Source review (not executed tests)

**Locale architecture — a correct provider already existed and was reused, not replaced.**
`src/context/LanguageContext.jsx` is a single React-observed source of locale: React state + context, explicit ES/EN dictionaries in `src/i18n/translations.js`, default `es`, persisted under the **existing** `ndfm_lang` key, `document.documentElement.lang` set by effect, `Intl.DateTimeFormat`/`Intl.NumberFormat` exposed as `formatDate`/`formatNumber`. It performs **no** page reload, **no** translation API request and **no** DOM mutation to translate owned interface text. The published bundle's TreeWalker/MutationObserver/`__i18nOrig`/`translateBatch` engine does not exist in current source (see scan above) — the public bundle lags unpublished source. No new i18n framework was installed.

Portuguese: the `TranslationCache` entity still declares a `pt` target and the backend `translateBatch` function still exists (server-side, unused by migrated UI). Both were left untouched; Portuguese migration scope was **not** expanded.

**Migrated to explicit keys in this batch** (visible labels **and** ARIA/placeholders/empty-error copy):
- `SkipLink` — skip-to-content link.
- `RouteAnnouncer` — localized route title + "page loaded" announcement.
- `Breadcrumbs` — `aria-label`, home-icon `aria-label`, and label-only ES→EN mapping.
- `MobileTabBar` — mobile nav `aria-label` (tab labels/ARIA were already keyed).
- `BackButton` — visible label + `aria-label`.
- `SearchModal` — sr-only field label, input placeholder, close `aria-label`, quick-access heading, ⌘K tip, all result group headings, no-results copy, quick-link labels.
- `PageState` — loading / empty / error titles now keyed (the previous `lang === 'en'` branch was removed).
- `AccountGate`, `AppLoadingSkeleton`, `ProductionGuard` (offline banner), `PageNotFound`.

Header, desktop nav, mobile navigation dialog, language menu, footer and Home hero were already key-driven (`CalmHomeHeader`, `CalmNavigationDialog`, `LanguageMenu`, `LanguageToggle`, `CalmHomeFooter`, `Hero`) and were left as-is.

**Preserved:** Home Spanish hero is exactly `Embajada del Reino` / `Tu lugar de Destino`; the network string is exactly `Awaken apostolic Network`; logo assets, the header co-brand lockup grid and the footer mobile-hidden rule are unchanged. Route ids, paths, filters and records are untouched — the breadcrumb ES→EN map translates labels only. No Scripture text was machine-translated (Bible search results are rendered verbatim from the source text). No ministry or user records were mutated. Spanish strings were grammar-checked; no bare `Dios`/`God` is used as a name anywhere in the added copy.

## C. Blocked tests (explicitly not performed)

- Live language switch without reload — BLOCKED (no browser runtime).
- Navigate-then-reload persistence — BLOCKED.
- `html lang` runtime assertion — BLOCKED (source-reviewed only).
- No original-text reversion after switching — BLOCKED (no DOM engine remains in source, so no mechanism exists, but this was not runtime-confirmed).
- Mobile 390px / desktop 1440px inspection — BLOCKED.
- Build / type-check / lint — BLOCKED.
- `getRemediationReport` unauthenticated (401) and non-admin (403) paths — BLOCKED: no anonymous or non-admin session was available. Guards are present in source: `auth.me()` failure or absent user → 401; role outside `admin`/`master_admin`/`super_admin` → 403.

## D. Audit endpoint

`base44/functions/getRemediationReport/entry.ts` — read-only, admin-tier only, no parameters, no filesystem reads, no writes, no service data, no source disclosure. It returns a literal build-time JSON report (`batch_id`, `generated_at`, `changed_file_paths`, `implemented_items`, `tests[]`, `blockers`, `remaining_route_paths`, `next_batch`, `previous_batches`) mirroring this file and `home-branding-repair.md`. It is audit tooling, **not** a product feature, and **not** independent verification — it repeats these same self-reported facts.

## E. Blockers carried and new

1. Regular (non-transparent) NDF logo artwork still absent from the brand registry (`churchRegular: null`) — footer parity with the regular AAN logo remains blocked pending owner-supplied artwork. Carried from `home-branding-01`.
2. No browser runtime and no command execution in this batch (see section C).
3. Published bundles lag current source; no publish was performed.

## F. Pending — still Spanish-source, functional, NOT bilingual

Not migrated in this batch and **not** claimed bilingual: all Crecer routes (`/crecer`, `/devocionales`, `/biblia`, `/planes-lectura`, `/clases-discipulado`, `/rutas`, `/retos`, `/mentoria`, `/universidad`, `/biblioteca`, `/notas`, `/mis-descargas`), all Conectar routes (`/comunidad`, `/noticias`, `/chat`, `/testimonios`, `/muro-de-fe`, `/directorio`, `/miembros`, `/oracion`, `/circulos-oracion`, `/canal-oracion`, `/peticiones`, `/ministerios-hub`, `/voluntarios`, `/donaciones`, `/sanctuary`), all Vivir routes (`/calendario`, `/categorias-eventos`, `/registro-eventos`, `/checkin`, `/checkin-event`, `/gather`, `/mensajes-hub`, `/blog-predicaciones`, `/series-predicaciones`, `/audio-sermones`, `/predicadores`, `/galeria`, `/transmision`), all Yo routes (`/perfil`, `/mis-envios`, `/notificaciones`, `/encuestas`, `/formularios`, `/changelog`, `/suscripciones`), all Líderes and admin children, the four auth page bodies (`/login`, `/register`, `/forgot-password`, `/reset-password`), and the legacy gold `/` Landing header/footer branch. Earlier partial ES/EN work on some of these surfaces remains in place but is **not** certified here.

**Stages 5 and 6 are NOT complete.** Next batch: Crecer, bounded and evidence-based, then Conectar → Vivir → Yo → Líderes (all children) → Mi Perfil.