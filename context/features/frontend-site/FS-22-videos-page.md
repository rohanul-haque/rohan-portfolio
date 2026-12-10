# FS-22 — Videos page

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-14, FS-18
**Reference:** `reference/stitch/videos.html` · design prompt 06

## Goal
`/videos`: PageHeader with count, optional platform filter links, grid of VideoCards (reels row if any), pagination, empty state.

## Files
- `client/src/app/(site)/videos/page.tsx`
- `client/src/app/(site)/videos/loading.tsx`

## Spec
URL params `platform`, `page`. JSON-LD `ItemList` of `VideoObject` (name, thumbnailUrl, uploadDate, embedUrl, duration ISO 8601 converted from "mm:ss"). Metadata title "Videos".

## Tasks
- [ ] **1.** Page + filters + pagination.
- [ ] **2.** JSON-LD.
- [ ] **3.** Loading + empty.
- [ ] **4.** Visual QA vs the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- Page has zero iframes until a play button is clicked.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
