# BE-13 — Core team members

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-07
**Reference:** `reference/stitch/admin-team.html` + `admin-team-modal.html` · `reference/stitch/home.html` #team

## Goal
Team members with photo or initials fallback, role, bio, socials.

## Files
- `shared/src/schemas/team.ts`
- `server/src/models/TeamMember.ts`
- `server/src/services/team.service.ts`
- `server/src/routes/admin/team.routes.ts`

## Spec
```ts
TeamMember { name: string /* 2–60 */, role: string /* ≤40 */, bio?: string /* ≤140 — gap fix */, photo?: MediaRef,
             socials: { facebook?, linkedin?, github? }, order: number, isVisible: boolean /* "Active Status" */ }
```
Virtual `initials` (first letters of first two words, uppercase), included in JSON. Endpoints: `GET/POST /admin/team`, `PUT/DELETE /admin/team/:id`, `PATCH /admin/team/reorder`. Delete destroys photo. Revalidate `team`,`home`.

## Tasks
- [x] **1.** Add Zod schemas to `shared/src/schemas/team.ts`.
- [x] **2.** Create the `TeamMember` model with indexes.
- [x] **3.** Write the service (list, create, update, delete, reorder) — media cleanup + `revalidate` on every write.
- [x] **4.** Write controllers + admin routes (mounted on the admin router) and export a `listPublic()` service function (used by BE-18 `/public/home` and `/public/about`).
- [x] **5.** Tests: public returns only visible items sorted by `order`; create validation error; reorder; auth required.

## Acceptance
- Member without photo returns `initials` "FS" for "Farhan Sadik".

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
