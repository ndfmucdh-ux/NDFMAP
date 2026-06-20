# NDFM — Data Architecture (Base44)

> Full phased forensic architecture and migration plan: see `docs/DATABASE_ARCHITECTURE_PHASED_FORENSIC_MASTERPLAN.md`.
>
> Earlier forensic audit: see `docs/DATABASE_FORENSIC_AUDIT_2026.md`.

> **Platform reality check.** This app's data layer is **Base44 Entities** — JSON-schema
> documents stored in a managed NoSQL-style store. There is **no SQL DDL, no foreign keys,
> no manual `CREATE INDEX`, and no runnable migration scripts.** Relationships are
> *by-convention* (one document stores another's `id` / `email` as a string field).
> Indexing and sharding are handled automatically by the platform. This document is the
> source of truth for how we model, relate, secure, and query data — written against what
> the platform actually supports, not generic SQL theory.

---

## 1. Entity Relationship Model (logical ERD)

Relationships are reference-by-value. `→` means "stores the other's key".

```
User (built-in: id, email, full_name, role)
  ├─ 1—N  RoleRequest            (user_email)
  ├─ 1—N  Donacion               (user_email)
  ├─ 1—N  Asistencia             (user_email)
  ├─ 1—N  DevocionalNota         (user_email)
  ├─ 1—N  SuscripcionDevocional  (user_email)
  ├─ 1—N  Notificacion           (user_email | "" = broadcast)
  ├─ M—N  UserFollow             (follower_email → following_email)
  ├─ M—N  ProfileLike            (liker_email   → profile_email)
  └─ M—N  CommunityReaction      (reactor_email → item_key)

Campus (id)
  ├─ 1—N  Evento        (campus_id)
  ├─ 1—N  Asistencia    (campus_id)
  └─ 1—N  CasaDeVida    (campus_id)

CasaDeVida (id)  "House of Life" small group
  ├─ 1—N  CasaMiembro     (casa_id)
  ├─ 1—N  CasaAsistencia  (casa_id)
  ├─ 1—N  CasaFinanciero  (casa_id)
  ├─ 1—N  CasaNota        (casa_id)
  ├─ 1—N  CasaIncidente   (casa_id)
  ├─ 1—N  CasaClase       (casa_id)
  └─ 1—N  CasaChatMsg     (casa_id)

ServicioSemanal (id) — weekly service plan; consumed by AVTeam / ProductionTeam / FloorManagers

Mentoria domain
  SolicitudMentoria (user_email, mentor_email, mentor_id) ─┐
  CitaMentoria      (user_email, mentor_email)             ├─ same people, parallel records
  MentoriaSesion    (solicitud_id)  ⚠ see §5                ┘

Messaging (channel/room keyed, not FK-enforced)
  MensajeChat    (canal)
  MensajeOracion (sala_id)
  SquadMessage   (squad_id)
  StudyInvite    (from_email → to_email)
```

---

## 2. Schema design conventions

- **Keys**: prefer `*_email` for user references (stable, human-debuggable, matches `{{user.email}}` in RLS). Use `*_id` for non-user entity references.
- **Enums** for any closed set (`status`, `type`, `role`, `category`) — keeps data clean without a lookup table.
- **Denormalize display fields** intentionally: messages/records copy `user_name` + `user_avatar` at write time. This is correct for a document store — it avoids an N+1 read to resolve the author on every render. Trade-off: a renamed user won't retro-update old messages (acceptable).
- **Never store large blobs** on a field. Upload via `UploadFile`, store the returned `file_url` string (already the pattern in chat image upload, store products, etc.).
- **Defaults** on every optional enum/boolean so reads never hit `undefined`.

---

## 3. Indexing & query optimization

The platform auto-indexes; we optimize by **shaping queries**, not declaring indexes.

| Pattern | Rule |
|---|---|
| List newest | `.list('-created_date', N)` — always pass a limit |
| Scoped fetch | `.filter({ casa_id })` / `.filter({ user_email })` — filter server-side, never fetch-all-then-filter in JS |
| Avoid N+1 | Fetch the parent set once, then fetch children with a single `.filter` and **group in memory** (already applied in directory/report refactors) |
| Pagination | Use `skip` + limit for long lists; don't load full datasets into memory |
| Realtime | Prefer `Entity.subscribe()` over polling for chat/prayer rooms |

**Anti-pattern to keep hunting:** `Entity.list()` with no limit followed by `.filter()` in JavaScript. That reads the whole collection. Replace with a server-side `.filter({...}, sort, limit)`.

---

## 4. Data consistency & security (RLS)

Consistency here is enforced primarily through **Row-Level Security**, since there's no
transactional FK layer. Canonical patterns now applied:

- **Owner-write**: `create`/`update` gated on `data.<owner>_email == {{user.email}}`.
- **Owner-or-admin delete**: `$or` of owner-email and `{ user_condition: { role: "admin" } }`.
- **Open read, locked write** for shared social/messaging surfaces (`read: {}`) so the
  community can see content but can't forge or tamper with others' records.
- **Reaction exception**: `MensajeChat.update` is intentionally **open**, because reactions
  are stored as an array on the *message author's* document and any member must be able to
  append. Create stays owner-locked; delete stays owner/admin.

### Entities hardened in this sweep
RoleRequest · DevocionalNota · SuscripcionDevocional · MensajeChat · MensajeOracion ·
SquadMessage · UserFollow · CommunityReaction · ProfileLike · SolicitudMentoria · StudyInvite
· Donacion · Asistencia · PastoralAlert · ConversacionPastoral · MensajePastoral · SyncState

---

## 5. Known issues / tech debt (flagged, not silently changed)

1. **`CasaMiembro` RLS uses `{"data.casa_id": {"$in": []}}`** — an empty `$in` is always
   false, so only admins can currently manage house members through RLS. This looks like a
   placeholder that was meant to be populated with the leader's house IDs at request time.
   Fixing it properly needs a backend function (or a `casa_leader_email` field on the doc) —
   recommend resolving before relying on leader self-service.
2. **`MentoriaSesion` read rule references `data.mentor_email` / `data.mentee_email`** which
   **do not exist** in its schema (only `solicitud_id`). Rule fails closed (admin-only read) —
   safe, but dead. Align the schema (add the two email fields, copied from the parent
   `SolicitudMentoria` at creation) to make session visibility work for participants.
3. **No `campus_id` on several campus-scoped reads** — multi-campus isolation is partial.
   When true tenant isolation is required, add `campus_id` filters to the relevant queries.

---

## 6. Scalability plan

- **Reads scale** via `.filter` + limit + auto-index; keep limits on every list call.
- **Hot collections** (MensajeChat, Notificacion, Asistencia) grow unbounded — add a
  scheduled prune/archive function when volume warrants (e.g. archive chat > 12 months).
- **Broadcasts**: `Notificacion` with `user_email = ""` is a single fan-out row read by all —
  cheap. Keep using that instead of N per-user rows.
- **Denormalized counters** (e.g. follower counts) should be computed in a backend function
  on a schedule rather than counted on every profile render once the graph grows.

---

## 7. "Migrations" on Base44

A migration = an **additive edit to the entity JSON schema**. Adding a field is safe and
non-breaking (old records read the default). Removing/renaming a field is the risky case —
do it only with a backfill step. There are no SQL migration files to run; the schema file
*is* the migration.