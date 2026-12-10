# FD-17 — Watch & Learn manager

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-04, BE-16
**Reference:** `reference/stitch/admin-videos.html`

## Goal
Header (Show Section key `videos`, Add Video, Save Changes), StatusTabs (All / Published / Featured / Drafts), search, grid of video cards: thumbnail, "YouTube • 14:22", status badge, title, category + views line, "Featured #1" chip, Edit, open ↗, delete.

## Files
- `client/src/app/dashboard/videos/page.tsx`
- `client/src/components/dashboard/videos/video-admin-card.tsx`

## Spec
Library `image-card` + `badge` + `button`. Delete → ConfirmDelete. `?new=1` opens FD-18.

## Tasks
- [ ] **1.** Grid + tabs + search.
- [ ] **2.** Delete flow, empty + skeleton.
- [ ] **3.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Counts and cards match the API.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
