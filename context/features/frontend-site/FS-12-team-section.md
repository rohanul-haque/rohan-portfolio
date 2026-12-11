# FS-12 — Core Team section

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** DS-04, FS-01
**Reference:** `reference/stitch/home.html` #team

## Goal
Label "COLLABORATORS ✱", H2 "Core Team", grid of member cards (photo or initials tile, name, role, social icon buttons, hover bio).

## Files
- `client/src/components/sections/team.tsx`
- `client/src/components/sections/team-card.tsx`

## Spec
`TeamCard`: `Card` + `Avatar` (square, photo or `initials` fallback on a colour picked deterministically from the name: main/yellow/pink/green) + name + role + icon `Button`s (facebook/linkedin/github, only filled) with `Tooltip`; `Hover Card` shows `bio` when present. Grid 4/2/1.

## Tasks
- [x] **1.** Build TeamCard.
- [x] **2.** Build Team section.
- [x] **3.** Check against the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- "Farhan Sadik" without photo shows "FS" tile like the Stitch screen.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
