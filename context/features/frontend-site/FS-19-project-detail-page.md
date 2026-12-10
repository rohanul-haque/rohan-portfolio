# FS-19 — Project detail (case study) page

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-11
**Reference:** `reference/stitch/project-detail.html` · design prompt 04B

## Goal
`/projects/[slug]`: header with back link, Case Study sticker, title, summary, Live Demo / Source Code, cover, meta (role, duration, category, stack), gallery carousel, The Problem, The Solution, Key Features, Related Projects.

## Files
- `client/src/app/(site)/projects/[slug]/page.tsx`
- `client/src/components/project/project-gallery.tsx`

## Spec
- `generateStaticParams` from `getProjectSlugs()`; `dynamicParams = true`; 404 via `notFound()`.
- `ProjectGallery`: library `carousel` of bordered images (only if gallery not empty).
- Info `Card` (sticky on desktop): Role, Duration, Category, Stack badges, links.
- Sections as headed blocks; features as list with ✱ bullets.
- Related: 3 `ProjectCard`s, heading "Same Category ✱ Related Projects".
- Metadata: title = project title, description = summary, canonical, OG image = cover; JSON-LD `CreativeWork` + `BreadcrumbList`.

## Tasks
- [ ] **1.** Page + static params + metadata.
- [ ] **2.** Gallery carousel.
- [ ] **3.** Info card + sections + related.
- [ ] **4.** Visual QA vs the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- Draft slug → 404 page; Rich Results Test validates the breadcrumb.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
