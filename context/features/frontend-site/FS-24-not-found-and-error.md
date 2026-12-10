# FS-24 — 404 and error pages

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-02
**Reference:** `reference/stitch/not-found.html`

## Goal
Branded 404 (sticker "Page not found ✱", huge 404, text, Go Home + Read the Blog) and an error boundary in the same style.

## Files
- `client/src/app/not-found.tsx`
- `client/src/app/(site)/error.tsx`

## Spec
404 uses library `empty` + `Button`s inside the site layout (navbar/footer). `error.tsx` (client): "Something broke ✱", `Button` "Try again" (`reset()`).

## Tasks
- [ ] **1.** Build 404.
- [ ] **2.** Build error boundary.
- [ ] **3.** Visual QA vs the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- Unknown URL returns HTTP 404 with the branded page.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
