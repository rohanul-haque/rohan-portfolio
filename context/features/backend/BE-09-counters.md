# BE-09 — Stats counters

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-07
**Reference:** `reference/stitch/home.html` #stats · `reference/original-server-README.md` §3.3 (Counter)

## Goal
Ordered list of counters ("3+ Years Experience") with optional automatic values.

## Files
- `shared/src/schemas/counter.ts`
- `server/src/models/Counter.ts`
- `server/src/services/counter.service.ts`
- `server/src/routes/admin/counters.routes.ts`

## Spec
```ts
Counter { label: string /* ≤30 */, value: number, suffix?: "+" | "%" | "" , icon?: string,
          autoSource?: "posts" | "videos" | "projects" | null, color?: "main"|"yellow"|"pink"|"green",
          order: number, isVisible: boolean }
```
When `autoSource` is set, the public value = count of published items of that type (computed in BE-18).
Endpoints: `GET/POST /admin/counters`, `PUT/DELETE /admin/counters/:id`, `PATCH /admin/counters/reorder`. Max 6 counters. Revalidate `counters`,`home`.

## Tasks
- [x] **1.** Add Zod schemas to `shared/src/schemas/counter.ts`.
- [x] **2.** Create the `Counter` model with indexes.
- [x] **3.** Write the service (list, create, update, delete, reorder) — media cleanup + `revalidate` on every write.
- [x] **4.** Write controllers + admin routes (mounted on the admin router) and export a `listPublic()` service function (used by BE-18 `/public/home` and `/public/about`).
- [x] **5.** Tests: public returns only visible items sorted by `order`; create validation error; reorder; auth required.

## Acceptance
- Creating a 7th counter → 400.
- Reorder persists `order` = array index.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
