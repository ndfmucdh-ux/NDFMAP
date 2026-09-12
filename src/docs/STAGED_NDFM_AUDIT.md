# Nación de Fe Michigan Campus — staged audit

## Scope and source of truth
Current project tokens, `brandAssets.js`, ministry catalog, router, and navigation are authoritative. No public-site rollback, Kingdom University branding, AYD branding, invented ministry names, or data migrations were used.

## Stage 0 — implemented foundation
- Home/shared branding and deterministic ES/EN provider addressed.
- Home route: `/home`; public entrance: `/`.
- Exact hero headline keys implemented for ES/EN.
- Shared header lockup uses consistent rows and optical image bounds.
- Desktop footer is hidden at the established `lg` mobile breakpoint.
- Google Translate DOM overlay and its stale widget styling removed as the translation mechanism.
- Translation namespace parity is exposed by `translationParity`; no automated test runner exists in the current project scripts.
- Blocker: the approved asset registry contains a transparent NDF logo only. A regular/non-transparent NDF footer logo URL is not available; the footer therefore uses an accessible text lockup rather than fabricating or altering artwork. Approved AAN regular artwork remains available.

## Sequential route inventory
### Stage 1 — Crecer (shared audit implemented)
Routes: `/crecer`; canonical child areas `/devocionales`, `/biblia`, `/planes-lectura`, `/clases-discipulado`, `/rutas`, `/retos`; mentorship `/mentoria`, `/ministerio-mentores`; first-step flows `/primeros-pasos`, `/primeros-pasos-hub`, `/nuevos-creyentes`, `/onboarding`; standalone resources `/universidad`, `/notas`, `/biblioteca`, `/mis-descargas`, `/descargas`, `/visita`, `/virtual-tour`. Preserved nested `?area=`, `?id=`, progress, modal and enrollment flows. Shared workspace headings, tabs, descriptions, back navigation, loading text, bottom-tab clearance, focus treatment and reduced-motion behavior now react to ES/EN. Data-backed Spanish content remains intact and falls back visibly when no English field exists.

### Stage 2 — Conectar (shared audit implemented)
Routes: `/comunidad`, `/noticias`, `/chat`, `/testimonios`, `/testimonios-multimedia`, `/muro-de-fe`, `/directorio`, `/miembros`, `/oracion`, `/peticiones`, `/muro-oracion` (canonical redirect), `/circulos-oracion`, `/canal-oracion`, `/ministerios-hub`, `/nacion-kids`, `/next-gen`, `/generacion-de-fe`, `/next-level`, `/k-mens`, `/k-womens`, legacy ministry aliases, `/voluntarios`, `/casas-de-vida`, `/casa-dashboard?id=…`, `/donaciones`, `/sanctuary`. Shared community, prayer and ministry surfaces now use locale-aware headings, descriptions, cards, calls to action, interest forms and daily practices. Canonical ministry aliases, role gates, records, forms, prayer privacy, Casa leadership access and donation history were preserved.

### Stage 3 — Vivir (shared audit implemented; child audit active)
Routes: `/calendario`, `/categorias-eventos`, `/registro-eventos`, `/checkin`, `/checkin-event`, `/gather`, `/mensajes`, `/mensajes-hub`, `/blog-predicaciones`, `/sermon`, `/series-predicaciones`, `/audio-sermones`, `/predicadores`, `/galeria`, `/transmision`, `/red-ucdh`, `/sermones-ucdh`, `/multi-site-ucdh`. Canonical event and message workspaces now provide ES/EN headings, tab labels, descriptions, loading states, mobile clearance and reduced-motion behavior while preserving registration, playback, series, detail and check-in routes.

### Stage 4 — Yo (shared audit implemented; deep profile remains Stage 6)
Routes: `/perfil`, `/mis-envios`, `/notificaciones`, `/encuestas`, `/formularios`, `/changelog`, `/suscripciones`. Profile entry, submission history, notification states, surveys and forms now expose locale-aware public headings, filters, summaries, calls to action and empty/account states without changing user records or role gates. Deep profile widgets and their dialogs remain assigned to Stage 6.

### Stage 5 — Líderes (audit started)
Leadership hub headings, tab labels and daily practice now respond to ES/EN with role gates, dashboards and data untouched. Remaining leader/admin panels stay queued.
`/leaders-dashboard`, `/leaders-hub`, `/lumina`, `/tareas`, `/people-crm`, `/chat-pastoral`, `/service-planner`, `/av-team`, `/production-team`, `/floor-managers`, `/admin/centro`, `/admin/reportes`, `/admin/analisis`, `/admin/pastoral`, `/admin/crecimiento`, `/admin/planificador`, `/admin/campus-reportes`, `/panel-voluntarios`, `/guarderia`, `/campus`, `/asistente-ia`, `/asistencia`, `/asistencia-dashboard`, `/shared-data`, `/equipo-ministerial`, `/directorio-talentos`.

### Stage 6 — Mi Perfil (audit started)
Account deletion flow is now bilingual, including its confirmation word, without altering the deletion logic or backend call. Remaining profile widgets stay queued.
`/perfil` and its profile settings, role requests, invitations, achievements, activity, events, volunteer shifts, membership history, account deletion and related dialogs/states.

## Files changed in Stage 0
`src/lib/brandAssets.js`, `src/i18n/translations.js`, `src/context/LanguageContext.jsx`, shared language/header/hero/footer/navigation components, shared network labels, `index.html`, and this report.

## Validation status
No build/lint/runtime suite was executed in this editing environment. Responsive and authorization runtime verification remain pending; no claim of passing tests is made. Deep legacy child controls that do not yet expose locale fields still use the explicit Spanish-source fallback; full English parity for those controls remains documented work rather than a destructive translation of stored content.