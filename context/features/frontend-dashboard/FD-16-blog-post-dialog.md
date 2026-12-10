# FD-16 — Write / Edit Blog Post dialog

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-14, FD-15
**Reference:** `reference/stitch/admin-blog-modal.html`

## Goal
"Write / Edit Blog Post" (full-screen below lg): Article Title, Slug (auto), Category / Source Badge (Original / LinkedIn / Facebook), Original post URL (when not Original), Read Time (auto, overridable), Publish Date (date-picker), Excerpt (220 counter), Cover (1200×630), Social Share Toggles (Facebook, Instagram, LinkedIn), Tags, Rich Text editor, SEO collapsible (title 60, description 160), Featured, buttons Cancel / Save Draft / Publish Post.

## Files
- `client/src/components/dashboard/blog/post-dialog.tsx`

## Spec
RHF + `postCreateSchema`; `RichTextEditor` via `Controller`; reading-time preview = words/200 from editor text; autosave draft to `localStorage` every 10s and offer restore on open; dirty-guard on close. Save Draft → `status:"draft"`; Publish Post → `status:"published"`.

## Tasks
- [ ] **1.** Dialog layout + fields.
- [ ] **2.** Editor integration + reading time preview.
- [ ] **3.** Autosave/restore + dirty guard.
- [ ] **4.** Mutations + invalidation + toasts.
- [ ] **5.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Publishing a Bangla post shows it on /blog in Hind Siliguri; a `<script>` pasted into the editor never reaches the public page.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
