# FD-18 — Add / Edit Video dialog (paste link)

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-17
**Reference:** `reference/stitch/admin-videos-modal.html`

## Goal
"Add / Edit Video": Video URL (YouTube / Facebook / LinkedIn / Instagram / Vimeo) with instant platform detection + embed preview + auto thumbnail, Title, Description, Custom Thumbnail (16:9, optional), Duration Badge, Category Tag, Reel switch, Featured switch + order, Views (manual), Status, Publish date.

## Files
- `client/src/components/dashboard/videos/video-dialog.tsx`

## Spec
On URL blur run `parseVideoUrl` from `@rohan/shared` → show platform `Badge`, embed preview (iframe in a bordered 16:9 frame) and YouTube thumbnail fallback. Unknown platform → warning `Alert` but still allowed (opens link in new tab on the site).

## Tasks
- [ ] **1.** Dialog + URL detection + preview.
- [ ] **2.** Mutations.
- [ ] **3.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Pasting a youtu.be link fills platform and thumbnail before saving.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
