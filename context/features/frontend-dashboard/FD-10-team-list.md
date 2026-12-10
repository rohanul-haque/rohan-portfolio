# FD-10 — Core Team page

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-04, BE-13
**Reference:** `reference/stitch/admin-team.html`

## Goal
Header (Show Section key `team`, + Add Team Member, Save Changes) and a grid of member cards: photo/initials, name, role badge, order "#n", bio, short social handles, Visible badge, Edit, Delete; drag to reorder.

## Files
- `client/src/app/dashboard/team/page.tsx`
- `client/src/components/dashboard/team/team-member-card.tsx`

## Spec
`shortUrl()` util: `https://github.com/rohanul` → `github.com/rohanul`. Reorder with dnd-kit grid → Save Changes → `PATCH /admin/team/reorder`.

## Tasks
- [ ] **1.** Member card.
- [ ] **2.** Grid + reorder + save.
- [ ] **3.** Delete flow + empty state.
- [ ] **4.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Inactive members appear greyed with "Hidden" badge.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
