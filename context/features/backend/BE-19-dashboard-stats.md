# BE-19 — Dashboard stats (Overview)

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-17, BE-18
**Reference:** `reference/stitch/admin-overview.html`

## Goal
Numbers and series for the Overview page.

## Files
- `server/src/services/stats.service.ts`
- `server/src/routes/admin/stats.routes.ts`

## Spec
`GET /admin/stats/summary` → `{ projects: { total, newThisMonth }, posts: { total, published, viewsThisMonth? }, videos: { total, totalViews }, team: { total, active }, messages: { unread }, timeline: { experience, education }, sections: { visible, total, flags } , recentMessages: [5] }`
`GET /admin/stats/content-per-month?months=6` → `[{ month: "2026-07", posts, videos, projects }]` — `$group` by `$dateToString` on `createdAt` — when it was added, so a back-dated post still shows (published items only; timezone `Asia/Dhaka`), zero-filled.

## Tasks
- [x] **1.** Summary aggregation (parallel counts).
- [x] **2.** Content-per-month aggregation with zero-fill + test.
- [x] **3.** Routes.

## Acceptance
- Numbers equal the counts shown on each dashboard list page.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
