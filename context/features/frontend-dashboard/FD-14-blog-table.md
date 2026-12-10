# FD-14 — Blog posts table

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-04, BE-15
**Reference:** `reference/stitch/admin-blog.html`

## Goal
Header (Show Section key `blog`, Write New Post, Publish Changes), StatusTabs (All / Published / Featured / Drafts), search, table: cover thumb, title + `/blog/slug`, source badge + reading time, views, pin button (toggles featured), status, Edit, open ↗.

## Files
- `client/src/app/dashboard/blog/page.tsx`
- `client/src/components/dashboard/blog/posts-table.tsx`

## Spec
Pin = optimistic `PUT { featured }`. "Publish Changes" is not needed for posts (each save is live) — render it as a link to the public blog or hide it; keep header layout. `?new=1` opens FD-16 dialog.

## Tasks
- [ ] **1.** Table + tabs + search.
- [ ] **2.** Pin toggle.
- [ ] **3.** Empty + skeleton.
- [ ] **4.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Pinned post becomes the featured card on /blog.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
