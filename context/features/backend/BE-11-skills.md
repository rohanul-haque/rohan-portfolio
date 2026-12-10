# BE-11 — Skills

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-07
**Reference:** `reference/stitch/home.html` #skills

## Goal

Skills grouped by category (Frontend / Backend / Database / Tools).

## Files

- `shared/src/schemas/skill.ts`
- `server/src/models/Skill.ts`
- `server/src/services/skill.service.ts`
- `server/src/routes/admin/skills.routes.ts`

## Spec

```ts
Skill { name: string /* ≤30 */, category: "frontend"|"backend"|"database"|"tools", icon?: string /* lucide icon name */,
        order: number, isVisible: boolean }
```

Endpoints: `GET/POST /admin/skills`, `PUT/DELETE /admin/skills/:id`, `PATCH /admin/skills/reorder` (order within category). Revalidate `skills`,`home`. Index `{ category:1, order:1 }`.

## Tasks

- [ ] **1.** Add Zod schemas to `shared/src/schemas/skill.ts`.
- [ ] **2.** Create the `Skill` model with indexes.
- [ ] **3.** Write the service (list, create, update, delete, reorder) — media cleanup + `revalidate` on every write.
- [ ] **4.** Write controllers + admin routes (mounted on the admin router) and export a `listPublic()` service function (used by BE-18 `/public/home` and `/public/about`).
- [ ] **5.** Tests: public returns only visible items sorted by `order`; create validation error; reorder; auth required.

## Acceptance

- Public grouping order: frontend, backend, database, tools.

## When done

Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
