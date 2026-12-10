# FD-08 — Experience & Education list page

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-04, BE-12
**Reference:** `reference/stitch/admin-experience.html`

## Goal
Page header ("Section Visible" badge, Show Section switch key `journey`, + Add Entry, Save Changes) and two cards: "Work Experience · N Entries" and "Education & Certifications · N Entries", each row with period, location, title — org, summary, highlights, Visible badge, Edit, Delete, drag handle.

## Files
- `client/src/app/dashboard/experience/page.tsx`
- `client/src/components/dashboard/experience/timeline-list-card.tsx`

## Spec
Data: `GET /admin/timeline`. Drag reorder inside a card (dnd-kit) → local order; "Save Changes" sends `PATCH /admin/timeline/reorder` per type (disabled until changed). Delete → `ConfirmDelete` → DELETE → invalidate. Edit/Add opens FD-09 dialog.

## Tasks
- [ ] **1.** List cards with rows.
- [ ] **2.** Reorder + Save Changes.
- [ ] **3.** Delete flow.
- [ ] **4.** Empty states ("No work entries yet").
- [ ] **5.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Hidden entry shows a "Hidden" badge here and disappears from the public journey section.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
