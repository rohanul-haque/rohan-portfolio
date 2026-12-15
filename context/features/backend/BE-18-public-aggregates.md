# BE-18 — Public aggregate endpoints (home, about)

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-08, BE-09, BE-10, BE-11, BE-12, BE-13, BE-14, BE-15, BE-16
**Reference:** `reference/original-server-README.md` §4.1 · `context/project-overview.md` (home order)

## Goal
One request returns everything the Home page needs; another returns the About page data.

## Files
- `server/src/services/home.service.ts`
- `server/src/controllers/home.controller.ts`
- `server/src/routes/public.routes.ts`

## Spec
`GET /public/home` → `{ settings, hero, counters (auto values resolved), about, skills: {frontend[],backend[],database[],tools[]}, timeline: {experience[],education[]}, projects (featured first, max 8), team, posts (latest 4), videos (featured then latest, 4) }`. Skip queries for sections hidden in `settings.sections` (return `null`). All queries in `Promise.all`, `.lean()`, card projections.
`GET /public/about` → `{ settings, about, skills, timeline, team }`.
Tags used by the client: `home`, `settings` (+ section tags).

## Tasks
- [x] **1.** Write `home.service.ts` reusing each module's public service functions.
- [x] **2.** Resolve counters with `autoSource` via `countDocuments` of published items.
- [x] **3.** Routes + controllers.
- [x] **4.** Tests: hidden section returns null; counter auto value equals published count.

## Acceptance
- Home data in one call, < 150 ms locally with seed data.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
