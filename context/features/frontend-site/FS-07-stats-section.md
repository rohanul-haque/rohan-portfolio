# FS-07 — Stats / counter section

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** DS-04, FS-01
**Reference:** `reference/stitch/home.html` #stats

## Goal
Row of up to 4 counter cards with huge numbers and labels, each in an accent colour.

## Files
- `client/src/components/sections/stats.tsx`

## Spec
Props: `counters[]` (value already resolved). `Card` per counter, background by `counter.color` token (main/yellow/pink/green), number `font-heading text-5xl` + suffix, label `text-sm font-bold uppercase`. Grid 4 cols desktop, 2×2 mobile.

## Tasks
- [ ] **1.** Build the section.
- [ ] **2.** Render nothing when the section flag is off (parent passes `null`).
- [ ] **3.** Check against the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- Numbers come from the API, including auto-sourced ones.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
