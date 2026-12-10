# FD-13 — Project add/edit dialog

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-12
**Reference:** `reference/stitch/admin-projects-modal.html`

## Goal
"Add / Edit Project" dialog: Project Title (+ editable slug), Category, Featured on Home, Short Summary, Role, Duration, Tech Stack Tags, Live Demo URL, Source Code URL, Cover Image & Screenshots (cover + gallery up to 8), The Problem, The Solution, Key Features (one per line), Status Draft/Published.

## Files
- `client/src/components/dashboard/projects/project-dialog.tsx`
- `client/src/components/dashboard/projects/gallery-uploader.tsx`

## Spec
RHF + `projectCreateSchema`; slug auto-fills from title until edited (`slugify` on client); `TagInput` for tech; `GalleryUploader` (multi upload, reorder thumbnails with dnd-kit, remove); `LinesTextarea` features; status `toggle-group`. Publishing without cover shows the server error under the cover field.

## Tasks
- [ ] **1.** Gallery uploader.
- [ ] **2.** Dialog form + mutations.
- [ ] **3.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Creating a published project shows it on /projects after revalidation.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
