# FS-20 — Blog list page

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-13, FS-18
**Reference:** `reference/stitch/blog.html` · design prompt 05A

## Goal
`/blog`: PageHeader, search + source toggles (All/LinkedIn/Facebook/Original), featured post on page 1, 12-card grid, pagination, empty + skeleton.

## Files
- `client/src/app/(site)/blog/page.tsx`
- `client/src/app/(site)/blog/loading.tsx`

## Spec
Same URL-driven pattern as FS-18 (`q`, `source`, `tag`, `page`). Show `FeaturedPostCard` only when API returns `featured`. Metadata: title "Blog", description, canonical.

## Tasks
- [ ] **1.** Build the page using ListToolbar + LinkPagination.
- [ ] **2.** Loading + empty states.
- [ ] **3.** Metadata.
- [ ] **4.** Visual QA vs the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- `/blog?source=facebook` shows only Facebook-badged posts, server-rendered.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
