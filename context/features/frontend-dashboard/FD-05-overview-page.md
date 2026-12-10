# FD-05 — Overview page

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-04, BE-19
**Reference:** `reference/stitch/admin-overview.html` · design prompt 11

## Goal
"Dashboard Overview" with shortcuts, 8 KPI cards, content-per-month chart, (phase 2) traffic card, recent messages table, portfolio sections status chips.

## Files
- `client/src/app/dashboard/page.tsx`
- `client/src/components/dashboard/overview/kpi-grid.tsx`
- `client/src/components/dashboard/overview/content-chart.tsx`
- `client/src/components/dashboard/overview/recent-messages.tsx`
- `client/src/components/dashboard/overview/sections-status.tsx`

## Spec
Shortcuts: `Button` "+ Add Project" (`/dashboard/projects?new=1`) and "Write Blog Post" (`/dashboard/blog?new=1`).
KPIs (`Card` each, link to page): Total Projects (+N this mo) · Blog Posts · Watch & Learn (total views) · Core Team (All Active) · Unread Messages (Reply < 24h) · Experience & Edu (3 Work • 2 Edu) · Monthly Views (phase 2, else hide) · Live Sections (8/8).
Chart: library `chart` stacked bars (posts=main, videos=accent-yellow, projects=accent-pink), last 6 months.
Traffic card: render only when BE-21 is done; otherwise omit (no "Import Center" link).
Recent messages: `table` — sender + email, subject, category label, status `Badge`, relative time, View → `/dashboard/messages?id=`.
Sections status: chips per section flag (Live / Hidden), link to editor.

## Tasks
- [ ] **1.** KPI grid with skeletons.
- [ ] **2.** Content chart.
- [ ] **3.** Recent messages table.
- [ ] **4.** Sections status chips.
- [ ] **5.** Page assembly.
- [ ] **6.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Numbers match list pages; skeletons while loading; empty states when no data.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
