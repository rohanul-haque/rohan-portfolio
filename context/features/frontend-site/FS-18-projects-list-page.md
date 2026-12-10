# FS-18 — Projects list page

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-11, DS-04
**Reference:** `reference/stitch/projects.html` · design prompt 04A

## Goal
`/projects`: PageHeader with count badge, server-side search/category/sort/pagination via URL, grid, empty state, loading skeleton.

## Files
- `client/src/app/(site)/projects/page.tsx`
- `client/src/app/(site)/projects/loading.tsx`
- `client/src/components/site/list-toolbar.tsx`
- `client/src/components/site/link-pagination.tsx`

## Spec
- Page reads `searchParams` (`q`, `category`, `sort`, `page`) — Promise in Next 16, `await` it.
- `ListToolbar` = `<form method="get">` with library `input-group` search + submit; category options rendered as `Link`s styled as tabs/toggles (keep other params); sort `native-select` that submits on change (tiny client wrapper allowed) — works without JS via a submit button.
- `LinkPagination`: library `pagination` items as `<Link>` (← Prev, numbers, Next →), `rel="prev/next"`.
- Empty: `EmptyState` (search_off icon, "No projects match this filter", "Reset Filters" → `/projects`).
- `loading.tsx`: grid of `ProjectCardSkeleton`.
- Metadata: title "Projects", canonical `/projects` (+ `?page=n` only when n>1).

## Tasks
- [ ] **1.** Build ListToolbar and LinkPagination (reused by Blog/Videos).
- [ ] **2.** Build the page + loading state + empty state.
- [ ] **3.** Metadata.
- [ ] **4.** Visual QA vs the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- `/projects?category=frontend&page=2` renders on the server; filters work with JavaScript disabled.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
