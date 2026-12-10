# FD-12 — Projects manager table

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-04, BE-14
**Reference:** `reference/stitch/admin-projects.html`

## Goal
Header (Show Section key `projects`, + Add Project, Save Changes), StatusTabs (All / Published / Featured / Draft with counts), search, table: drag handle, cover thumb, title + `/projects/slug`, category + stack badges, Featured checkbox (instant), status badge, Edit, open ↗.

## Files
- `client/src/app/dashboard/projects/page.tsx`
- `client/src/components/dashboard/projects/projects-table.tsx`

## Spec
Library `table`; dnd-kit rows; featured checkbox → optimistic `PUT /admin/projects/:id { featured }`; open ↗ disabled for drafts. `?new=1` opens the dialog (FD-13). Query key `["projects", status, q, page]`.

## Tasks
- [ ] **1.** Table with tabs + search (URL synced).
- [ ] **2.** Featured toggle (optimistic).
- [ ] **3.** Reorder + Save Changes.
- [ ] **4.** `?new=1` handling, empty + skeleton.
- [ ] **5.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Counts in tabs match the API; reorder persists.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
