# Full Database Forensic Audit — NDFM App

## Executive summary
Latest phased architecture masterplan: see `docs/DATABASE_ARCHITECTURE_PHASED_FORENSIC_MASTERPLAN.md`.

Second production readiness sweep: see `docs/DATABASE_FORENSIC_SWEEP_2.md`.

The app uses Base44 Entities as a managed document data layer. The production architecture should therefore optimize around denormalized references, server-side filters, role-aware RLS, additive schema migrations, and bounded reads. This audit covers all routed domains in `app/routing/routeDefinitions.js`, not only the home page or major pages.

## Routed domain coverage
The application data model supports these route domains: public, events, prayer, discipleship, ministries, serving, media, community, sermons, groups, profile, messages, downloads, people, attendance, pastoral, content, payments, mentorship, admin, forms, AI, service, data, tasks, leadership, network, family, campus, education, store.

## Logical ERD structure
```text
User
  ├─ RoleRequest(user_email)
  ├─ Notificacion(user_email | broadcast)
  ├─ Donacion(user_email)
  ├─ StoreOrder(user_email)
  ├─ Asistencia(user_email, campus_id)
  ├─ SermonFavorite(user_email, sermon_id)
  ├─ ClaseProgreso(user_email, clase_id)
  ├─ PlanLecturaProgreso(user_email, plan_id)
  ├─ BibliotecaProgreso(user_email, media_id)
  ├─ DevocionalNota(user_email, devocional_id)
  ├─ UserFollow(follower_email, following_email)
  ├─ ProfileLike(liker_email, profile_email)
  └─ CommunityReaction(reactor_email, item_key)

Campus
  ├─ Evento(campus_id)
  ├─ CasaDeVida(campus_id)
  └─ Asistencia(campus_id)

Evento
  ├─ RegistroEvento(evento_id, evento, evento_date)
  ├─ RegistroCheckIn(evento_id)
  ├─ EventoTarea(evento_id)
  ├─ EventoChecklist(evento_id)
  └─ EventoMaterial(evento_id)

CasaDeVida
  ├─ CasaMiembro(casa_id, casa_leader_email)
  ├─ CasaAsistencia(casa_id, casa_leader_email, clase_id, member_id)
  ├─ CasaClase(casa_id)
  ├─ CasaChatMsg(casa_id)
  ├─ CasaFinanciero(casa_id)
  ├─ CasaIncidente(casa_id)
  ├─ CasaNota(casa_id)
  └─ ReporteCasaVida(casa_id)

ServicioSemanal
  ├─ run_of_show[]
  ├─ worship_songs[]
  ├─ graphics_slides[]
  └─ media_assets[]

Mentorship
  SolicitudMentoria(id, user_email, mentor_email)
    └─ MentoriaSesion(solicitud_id, mentor_email, mentee_email)

Prayer
  SalaOracion(id, leader_email)
    └─ MensajeOracion(sala_id, user_email)
  PeticionOracion(created_by, assigned_intercessor, privacy)
  CirculoOracion(id)

Content / learning
  Sermon(id) ─ SermonFavorite(sermon_id, user_email)
  Devocional(id) ─ DevocionalNota(devocional_id, user_email)
  ClaseDiscipulado(id) ─ ClaseProgreso(clase_id, user_email)
  PlanLectura(id) ─ PlanLecturaProgreso(plan_id, user_email)
  BibliotecaMedia(id) ─ BibliotecaProgreso(media_id, user_email)
```

## Schema design decisions implemented
1. `CasaAsistencia` now includes `casa_leader_email` as a denormalized relationship key so leader-scoped reads and future RLS can work without an N+1 lookup.
2. `RegistroEvento` now includes `evento_id`, `evento_date`, `status`, and `checked_in_at`, while keeping the legacy `evento` title field for backward compatibility.
3. `SermonFavorite` now has owner/admin RLS to prevent users from reading or deleting another user's saved sermons.
4. Existing relationship fields such as `MentoriaSesion.mentor_email`, `MentoriaSesion.mentee_email`, and `CasaMiembro.casa_leader_email` remain the correct pattern for participant/leader access control.

## Indexing strategy in Base44 terms
Base44 does not expose SQL-style `CREATE INDEX`. Optimization is implemented through predictable query shapes:

| Access pattern | Canonical query |
|---|---|
| User-owned records | `.filter({ user_email: user.email }, '-created_date', limit)` |
| Event registrations | `.filter({ evento_id }, '-created_date', limit)` |
| Casa records | `.filter({ casa_id }, '-date', limit)` |
| Leader-owned casa children | `.filter({ casa_leader_email: user.email }, '-date', limit)` |
| Sermon favorites | `.filter({ sermon_id, user_email }, '-created_date', 1)` |
| Notifications | `.filter({ user_email: user.email }, '-date', limit)` + broadcast query when needed |
| Public content | `.filter({ published: true }, '-created_date', limit)` where the entity supports it |

## Query optimization rules
- Never fetch all records and filter in React when an entity can be filtered server-side.
- Always pass limits to `.list()` and `.filter()`.
- For dashboards, fetch parent collections once and group children in memory instead of doing per-row child queries.
- Use denormalized display fields (`user_name`, `member_name`, `evento_date`) intentionally to avoid repeated lookups.
- For hot social/chat surfaces, use entity subscriptions or recent-window queries instead of unbounded history reads.
- For export/admin flows, keep service-role access behind an allowlist and admin role checks, as `dataBridge` already does.

## Data consistency rules
- User references use `*_email` for RLS compatibility.
- Entity references use `*_id` and may retain display copies like `evento` or `clase_title`.
- Closed lifecycle values use enums: `status`, `type`, `category`, `role`.
- Large media is stored as URLs only; binary/base64 content must not be stored in entity fields.
- Additive schema changes are safe; destructive field removals require a backfill period first.

## Migration script
A production-safe migration function was added: `databaseMigrationSweep`.

Recommended execution order:
1. Run with `{ "dryRun": true, "limit": 1000 }`.
2. Review `relationship_backfills`, `consistency_warnings`, and `duplicate_keys`.
3. Run with `{ "dryRun": false, "limit": 1000 }` only after reviewing the dry-run report.
4. Repeat until `pending_updates` returns `0`.

What it backfills:
- `CasaAsistencia.casa_leader_email` from `CasaDeVida.leader_email`.
- `MentoriaSesion.mentor_email` / `mentee_email` from `SolicitudMentoria`.
- `RegistroEvento.evento_id` / `evento_date` by exact unique event-title match.

What it reports but does not delete automatically:
- Duplicate saved sermons per user.
- Duplicate class progress per user.
- Duplicate reading-plan progress per user.
- Duplicate media-library progress per user.

## Scalability planning
- Hot entities to monitor: `MensajeChat`, `MensajeOracion`, `Notificacion`, `Asistencia`, `RegistroEvento`, `StoreOrder`, `CasaAsistencia`.
- Add archive/prune automations when each hot entity exceeds operational history needs.
- Keep public content entities read-optimized and user-owned entities RLS-optimized.
- Prefer append-only event logs for payments, attendance, and notifications; only mutate lifecycle fields like `status`.
- Use aggregate/report entities for dashboards once record volume grows, rather than recalculating totals on every page load.

## Production readiness checklist
- Relationship keys are explicit and backfillable.
- Owner-specific entities have RLS where safe to enforce immediately.
- Migration is admin-only and dry-run by default.
- Query strategy is documented per access pattern.
- Legacy fields are preserved to avoid breaking existing UI and records.