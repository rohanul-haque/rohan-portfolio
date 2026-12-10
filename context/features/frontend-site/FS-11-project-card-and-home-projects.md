# FS-11 — ProjectCard + Featured Projects section

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-06
**Reference:** `reference/stitch/home.html` #projects · `projects.html` (card)

## Goal
Reusable `ProjectCard` (+ skeleton) and the Home section with filter tabs and "View all projects →".

## Files
- `client/src/components/project/project-card.tsx`
- `client/src/components/project/project-card-skeleton.tsx`
- `client/src/components/sections/projects-section.tsx`

## Spec
`ProjectCard` (server): `Image Card` cover (fallback: `bg-main` block with first letter), `StickerBadge` "Featured ✱" when featured, title (link to `/projects/<slug>`), summary (line-clamp-2), up to 3 tech `Badge`s, `Button` size sm "Live" / "GitHub" (hidden if URL missing, `target=_blank rel=noopener`).
Home section: `SectionHeading` "SELECTED WORK ✱" / "Featured Projects"; category filter = library `Tabs` **or** `toggle-group` in a tiny client wrapper that filters the ≤8 cards already rendered (no refetch); 4 cards shown; `Button` "View all projects →" `/projects`.

## Tasks
- [ ] **1.** Build ProjectCard + skeleton.
- [ ] **2.** Build ProjectsSection with client-side filter wrapper.
- [ ] **3.** Check against the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- Card matches Stitch in light/dark; filter switches without network requests.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
