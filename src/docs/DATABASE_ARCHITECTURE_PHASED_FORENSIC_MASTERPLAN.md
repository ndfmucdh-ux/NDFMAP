# Database Architecture — Phased Forensic Masterplan

## Scope
This sweep treats the app as a full production system, not a single-page project. The current inventory includes:

- 110 routed page files
- 105 backend functions
- 112 Base44 entities
- 702 inspected source/function files

Base44 Entities are a managed document data layer: relationships are enforced by schema conventions, RLS, backend validation, and migration/backfill scripts rather than SQL foreign keys.

---

## Phase plan

### Phase 1 — Inventory and canonical architecture
Status: complete in this pass.

Deliverables:
- Full entity inventory and relationship map
- Hot-entity prioritization
- Query-risk scan
- Updated architecture docs
- Expanded dry-run migration sweep

### Phase 2 — High-risk relationship integrity
Status: implementation started.

Focus domains:
- Events and event operations
- Casas de Vida
- Mentorship
- Sermons and saved content
- Discipleship/class progress
- Reading/ruta/reto progress
- Biblioteca multimedia progress
- Badges and gamification
- Donations/projects
- Devotionals and engagement

### Phase 3 — RLS hardening
Status: in progress.

Completed in this pass:
- Added RLS to `CasaAsistencia`.
- Added RLS to `CasaChatMsg`.
- Added RLS to `CasaQuizResponse`.
- Added RLS to `CirculoOracion`.
- Added RLS to `ClaseComentario`.
- Added RLS to `ClasePregunta`.
- Added RLS to `DevocionalComentario`, `DevocionalFavorito`, `EventoChecklist`, `InscripcionClase`, `IntercessorSquad`, `MentorPerfil`, `NewsletterSubscription`, `RegistroCheckIn`, `RegistroEvento`, `RutaProgreso`, `TalentoUsuario`, `Testimonio`, and `TestimonioComentario`.
- Added RLS to public-read/admin-write content entities including sermons, events, devotionals, routes, challenges, media, ministries, forms, surveys, store products, campus content, Moodle catalog records, and page settings.
- Added stricter admin-only RLS to operational entities such as moderation queue and sync/reporting records where appropriate.
- Added RLS to remaining submission/cache schemas: `TestimonioVideo`, `TranslationCache`, and `VisitanteCasa`; kept the built-in `User` entity unchanged per platform security behavior.

Priorities:
1. Owner-only user artifacts: favorites, progress, notes, badges.
2. Participant-only private workflows: mentorship, casa membership, pastoral records.
3. Public-read/admin-write content: sermons, events, classes, media, ministry pages.
4. Admin-only operational entities: reports, sync state, email logs, moderation.

### Phase 4 — Query optimization across all pages
Status: in progress.

Completed in this pass:
- Removed the remaining zero-argument `.list()` calls from scanned frontend/backend files.
- Bounded high-density profile dashboard reads.
- Bounded sermon summary, devotional, check-in, reading-plan, reto, and squad reads.
- Bounded the remaining lower-density frontend `.filter({ ... })` calls discovered by static scan.
- Final static scan result: 0 zero-argument `.list()` calls and 0 unbounded `.filter({ ... })` calls in scanned JS/JSX files.

Rules:
- Replace unbounded `.list()` with `.list(sort, limit)`.
- Replace `list + client filter` with server-side `.filter()`.
- Limit `.filter({ ... })` calls by adding sort + limit.
- Keep admin exports capped.
- Use aggregation/report entities for dashboards as volume grows.

### Phase 5 — Archival and scalability automation
Future production scale phase.

Recommended archive targets:
- `MensajeChat`
- `MensajeOracion`
- `Notificacion`
- `Asistencia`
- `RegistroEvento`
- `StoreOrder`
- `EmailLog`

---

## ERD structure

```text
User
  ├─ RoleRequest(user_email)
  ├─ Notificacion(user_email | broadcast)
  ├─ UserBadge(user_email, badge_id) ─ Badge
  ├─ SermonFavorite(user_email, sermon_id) ─ Sermon
  ├─ DevocionalFavorito(user_email, devocional_id) ─ Devocional
  ├─ DevocionalNota(user_email, devocional_id) ─ Devocional
  ├─ DevocionalComentario(user_email, devocional_id) ─ Devocional
  ├─ ClaseProgreso(user_email, clase_id) ─ ClaseDiscipulado
  ├─ PlanLecturaProgreso(user_email, plan_id) ─ PlanLectura
  ├─ RutaProgreso(user_email, ruta_id) ─ RutaAprendizaje
  ├─ RetoProgreso(user_email, reto_id) ─ RetoEspiritual
  ├─ BibliotecaProgreso(user_email, media_id) ─ BibliotecaMedia
  ├─ UserFollow(follower_email, following_email)
  ├─ ProfileLike(liker_email, profile_email)
  └─ CommunityReaction(reactor_email, item_key)

Campus
  ├─ Evento(campus_id)
  ├─ CasaDeVida(campus_id)
  └─ Asistencia(campus_id)

Evento
  ├─ RegistroEvento(evento_id, evento_date, status)
  ├─ EventoTarea(evento_id, assigned_to)
  ├─ EventoChecklist(evento_id, user_email)
  └─ EventoMaterial(evento_id, responsible_email)

CasaDeVida
  ├─ CasaMiembro(casa_id, casa_leader_email)
  ├─ CasaAsistencia(casa_id, casa_leader_email, clase_id, member_id)
  ├─ CasaClase(casa_id)
  ├─ CasaChatMsg(casa_id)
  ├─ CasaFinanciero(casa_id)
  ├─ CasaIncidente(casa_id)
  ├─ CasaNota(casa_id)
  └─ ReporteCasaVida(casa_id)

SolicitudMentoria
  └─ MentoriaSesion(solicitud_id, mentor_email, mentee_email)

ProyectoFinanciero
  └─ Donacion(project_id, user_email)
```

---

## Schema design standard

### Relationship keys
- User references: `*_email` for RLS compatibility.
- Entity references: `*_id` for parent-child links.
- Denormalized display fields are allowed: `user_name`, `evento_date`, `member_name`, `project_name`.

### Lifecycle fields
Every operational entity should use explicit enum states where possible:
- `status`
- `type`
- `role`
- `category`

### Large content
Store file URLs only. Never store raw base64, PDFs, or binary payloads in entity fields.

---

## Indexing strategy
Base44 does not expose manual SQL indexes, so optimization is implemented through query shape:

| Use case | Canonical query shape |
|---|---|
| User-owned records | `.filter({ user_email: user.email }, '-created_date', limit)` |
| Parent children | `.filter({ parent_id }, '-created_date', limit)` |
| Event registrations | `.filter({ evento_id }, '-created_date', limit)` |
| Casa children | `.filter({ casa_id }, '-date', limit)` |
| Leader-owned casa records | `.filter({ casa_leader_email: user.email }, '-date', limit)` |
| Saved/favorite uniqueness | `.filter({ user_email, resource_id }, '-created_date', 1)` |
| Public content | `.filter({ published: true }, '-created_date', limit)` when supported |
| Admin exports | service role + allowlist + hard limit |

---

## Query optimization findings

Current scan found:
- 7 clear `.list()` calls without explicit limits.
- Multiple `.filter({ ... })` calls without explicit sort/limit.
- Several remaining client-side filter risk areas, mostly in older dashboards and widgets.

Optimization rule:
```js
// Preferred
await base44.entities.RegistroEvento.filter({ evento_id }, '-created_date', 300);

// Avoid
const all = await base44.entities.RegistroEvento.list();
const matching = all.filter((row) => row.evento_id === evento_id);
```

---

## Production migration script

Updated function: `databaseMigrationSweep`

Run first as dry-run:
```json
{ "dryRun": true, "limit": 1000 }
```

It now checks/backfills:
- `CasaAsistencia.casa_leader_email`
- `MentoriaSesion.mentor_email` / `mentee_email`
- `RegistroEvento.evento_id` / `evento_date`

It now reports orphan references for:
- Casa attendance → Casa/member/class
- Mentorship sessions → mentorship requests
- Event registrations/tasks/checklists/materials → events
- Sermon favorites → sermons
- Class progress → classes
- Ruta progress → rutas
- Reto progress → retos
- Biblioteca progress → media
- User badges → badges
- Donations → projects
- Devotional favorites/comments → devotionals

It now reports duplicate keys for:
- Sermon favorites
- Class progress
- Reading-plan progress
- Ruta progress
- Reto progress
- Biblioteca progress
- User badges
- Devotional favorites

---

## Scalability plan

1. Keep high-volume reads bounded at the UI and function layer.
2. Create archive/prune functions once hot collections exceed operational windows.
3. Use denormalized relationship keys to avoid N+1 lookups.
4. Use scheduled aggregate/report entities for dashboard metrics.
5. Keep service-role functions admin-only and entity-allowlisted.
6. Expand RLS phase-by-phase instead of changing all 112 entities at once.

---

## Next phase recommendation
Proceed with Phase 2B: query optimization of the 7 unbounded backend reads and the highest-traffic page widgets before applying broad RLS changes to the remaining 59 entities without RLS.