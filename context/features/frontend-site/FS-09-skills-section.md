# FS-09 — Skills section

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** DS-04, FS-01
**Reference:** `reference/stitch/home.html` #skills

## Goal
Label "TECH STACK", H2 "My Skills", four category cards (Frontend, Backend, Database, Tools) each listing skill tiles with icon + name.

## Files
- `client/src/components/sections/skills.tsx`
- `client/src/lib/icons.ts`

## Spec
`lib/icons.ts` maps the stored icon name to a lucide icon (fallback `Code`). Each category = `Card` with `h3` + list of `Badge`-like tiles. Empty categories hidden. Grid 4/2/1 columns.

## Tasks
- [ ] **1.** Icon map.
- [ ] **2.** Build the section.
- [ ] **3.** Render nothing when the section flag is off (parent passes `null`).
- [ ] **4.** Check against the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- Adding a skill in the dashboard shows it here after revalidation.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
