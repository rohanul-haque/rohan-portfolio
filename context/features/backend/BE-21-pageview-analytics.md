# BE-21 — Self-hosted page-view analytics (Overview traffic card)

**Layer:** Backend (server + shared) · **Phase:** 2 · **Depends on:** BE-19
**Reference:** `reference/stitch/admin-overview.html` (Traffic by Portfolio Section)

## Goal
Count page views per section and referrer without cookies, for the Overview traffic card.

## Files
- `server/src/models/PageViewDaily.ts`
- `server/src/routes/public.routes.ts`
- `server/src/services/stats.service.ts`

## Spec
`PageViewDaily { date: "YYYY-MM-DD" (Asia/Dhaka), section: home|about|projects|blog|videos|contact|other, path, referrer (host or "direct"), views }` unique `{date,path,referrer}`.
`POST /public/analytics/pageview { path, referrer? }` — ignore bots and `/dashboard`, 60/min/IP, upsert `$inc`. 204.
`GET /admin/stats/traffic?days=30` → `{ total, prevTotal, bySection: [{ section, views, pct }], topReferrer }`.

## Tasks
- [ ] **1.** Model + endpoint.
- [ ] **2.** Traffic aggregation + test.

## Acceptance
- Visiting 3 blog pages increases blog views by 3 for today.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
