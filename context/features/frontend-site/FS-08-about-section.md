# FS-08 — About section

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** DS-04, FS-01
**Reference:** `reference/stitch/home.html` #about · `about.html`

## Goal
Label "WHO I AM", H2 "About Me", portrait image card, paragraphs, Download CV + See Work buttons. Reused on Home and /about.

## Files
- `client/src/components/sections/about.tsx`

## Spec
Props: `about`, `variant?: "home" | "page"` (page variant uses larger image and no section label). `Image Card` portrait (alt with name), paragraphs (`isBangla` → font-bangla), `Button` "Download CV" (hidden when no CV; `download`, `target=_blank`), `Button` neutral "See Work →" (`about.seeWorkHref`).

## Tasks
- [x] **1.** Build the component with both variants.
- [x] **2.** Render nothing when the section flag is off (parent passes `null`).
- [x] **3.** Check against the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- Matches both the Home block and the /about block of the Stitch screens.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
