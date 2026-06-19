# Database Forensic Sweep 2 — Production Readiness

## Goal
Second whole-app sweep focused on production readiness: fewer unbounded reads, stronger relationship integrity checks, safer exports, and operational migration visibility.

## Findings addressed

### 1. Event registration read path
**Finding:** `RegistroEventos` loaded up to 500 registrations on page load and filtered client-side.

**Fix:** The page now loads only upcoming event metadata initially, then fetches registrations for the selected event with a server-side `.filter({ evento_id })` query. Legacy title matching remains for existing records.

**Production result:** Lower mobile payload, less memory churn, faster first render, and a clear indexed access pattern around `evento_id`.

### 2. Admin data export path
**Finding:** `dataBridge` fetched records first and then applied filters in memory.

**Fix:** `dataBridge` now uses service-role `.filter(filter, sort, safeLimit)` when a filter is provided, and clamps export limits to 1–1000.

**Production result:** Less read amplification and safer bounded exports.

### 3. Migration observability
**Finding:** The first migration sweep backfilled relationships but did not report parent-child reference integrity across enough domains.

**Fix:** `databaseMigrationSweep` now reports `orphan_references` for:
- `CasaAsistencia → CasaDeVida`
- `CasaAsistencia → CasaMiembro`
- `CasaAsistencia → CasaClase`
- `MentoriaSesion → SolicitudMentoria`
- `RegistroEvento → Evento`
- `SermonFavorite → Sermon`
- `ClaseProgreso → ClaseDiscipulado`
- `BibliotecaProgreso → BibliotecaMedia`

`PlanLecturaProgreso` is checked for duplicate user progress, but not treated as an orphan-risk relationship because some reading plans are static app data rather than entity records.

**Production result:** Admins can detect broken relationships before they become UI bugs or reporting inaccuracies.

## Updated ERD emphasis
```text
Evento(id)
  └─ RegistroEvento(evento_id, evento_date, status)

CasaDeVida(id, leader_email)
  ├─ CasaMiembro(casa_id, casa_leader_email)
  ├─ CasaClase(casa_id)
  └─ CasaAsistencia(casa_id, casa_leader_email, clase_id, member_id)

SolicitudMentoria(id)
  └─ MentoriaSesion(solicitud_id, mentor_email, mentee_email)

Sermon(id)
  └─ SermonFavorite(sermon_id, user_email)

ClaseDiscipulado(id)
  └─ ClaseProgreso(clase_id, user_email)

PlanLectura static/entity catalog
  └─ PlanLecturaProgreso(plan_id, user_email)

BibliotecaMedia(id)
  └─ BibliotecaProgreso(media_id, user_email)
```

## Query optimization standard
Use this rule across all pages and backend functions:

```js
// Preferred
await base44.entities.RegistroEvento.filter({ evento_id }, '-created_date', 300);

// Avoid
const all = await base44.entities.RegistroEvento.list('-created_date', 500);
const matching = all.filter((r) => r.evento_id === evento_id);
```

## Migration execution
Run the existing function:

```json
{ "dryRun": true, "limit": 1000 }
```

Review:
- `relationship_backfills`
- `orphan_references`
- `consistency_warnings`
- `duplicate_keys`

Only after review:

```json
{ "dryRun": false, "limit": 1000 }
```

## Remaining production recommendations
- Add archive automations for hot collections once operational history exceeds the UI window.
- Continue converting high-volume pages from `list + client filter` to server-side `.filter`.
- Preserve legacy display fields during all migrations until every route writes canonical IDs.
- Treat duplicate-key reports as manual cleanup candidates, not automatic deletion targets.