# BE-12 — Experience & Education timeline

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-07
**Reference:** `reference/stitch/admin-experience.html` + `admin-experience-modal.html` · `reference/stitch/home.html` #journey

## Goal
Work and education entries with highlights, ordered and individually hideable.

## Files
- `shared/src/schemas/timeline.ts`
- `server/src/models/Timeline.ts`
- `server/src/services/timeline.service.ts`
- `server/src/routes/admin/timeline.routes.ts`

## Spec
```ts
Timeline { type: "experience"|"education", period: string /* "2023 — Present" */,
           locationLabel?: string /* "Dhaka • Full-Time" */, title: string /* role or degree */,
           organization: string, summary?: string /* ≤400 */, highlights: string[] /* ≤8, each ≤200 */,
           order: number, isVisible: boolean }
```
Endpoints: `GET/POST /admin/timeline`, `PUT/DELETE /admin/timeline/:id`, `PATCH /admin/timeline/reorder`. Admin GET returns `{ experience: [], education: [] }`. Revalidate `timeline`,`home`,`about`.

## Tasks
- [ ] **1.** Add Zod schemas to `shared/src/schemas/timeline.ts`.
- [ ] **2.** Create the `Timeline` model with indexes.
- [ ] **3.** Write the service (list, create, update, delete, reorder) — media cleanup + `revalidate` on every write.
- [ ] **4.** Write controllers + admin routes (mounted on the admin router) and export a `listPublic()` service function (used by BE-18 `/public/home` and `/public/about`).
- [ ] **5.** Tests: public returns only visible items sorted by `order`; create validation error; reorder; auth required.

## Acceptance
- Hidden entries are excluded from public data but returned to admin.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
