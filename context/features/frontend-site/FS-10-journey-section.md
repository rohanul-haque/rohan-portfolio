# FS-10 — Experience & Education timeline section

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** DS-04, FS-01
**Reference:** `reference/stitch/home.html` #journey · `about.html`

## Goal
Label "JOURNEY ✱", H2 "Experience & Education", two columns (Experience | Education) of entry cards with period badge, location, title — organisation, summary, and a "Key highlights" accordion.

## Files
- `client/src/components/sections/journey.tsx`
- `client/src/components/sections/timeline-card.tsx`

## Spec
`TimelineCard`: `Card` + `Badge` (period) + location text + `h4` "`title` — `organization`" + summary + library `Accordion` "Key highlights" (only when highlights exist; list items). Two columns ≥md, stacked on mobile (Experience first).

## Tasks
- [ ] **1.** Build TimelineCard with the accordion.
- [ ] **2.** Build the section.
- [ ] **3.** Render nothing when the section flag is off (parent passes `null`).
- [ ] **4.** Check against the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- Accordion works with keyboard; collapsed by default.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
