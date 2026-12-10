# FS-16 — Home page assembly

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-03, FS-04, FS-05, FS-06, FS-07, FS-08, FS-09, FS-10, FS-11, FS-12, FS-13, FS-14, FS-15
**Reference:** `reference/stitch/home.html`, `home-mobile.html`, `home-dark.html`

## Goal
`/` renders all sections in order from one `getHome()` call, skipping hidden ones.

## Files
- `client/src/app/(site)/page.tsx`

## Spec
Order: Hero(+Marquee) #home → Stats #stats → About #about → Skills #skills → Journey #journey → Projects #projects → Team #team → Blog #blog → Videos #videos → Contact #contact. Each wrapped in `SectionContainer` with its id. `export const revalidate = 3600`. Metadata = root default (canonical `/`).

## Tasks
- [ ] **1.** Assemble the page.
- [ ] **2.** Pass `settings.sections` to skip hidden sections.
- [ ] **3.** Visual QA vs the three Home screens.

## Acceptance
- One API request for the whole page; hiding "team" in the dashboard removes the section and its mobile-menu link.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
