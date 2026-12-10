# FD-07 — Stats, marquee and skills cards (on Hero & About page)

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-06, BE-09, BE-11
**Reference:** No Stitch screen (gap G1) — style exactly like the Hero card in `admin-hero-about.html`

## Goal
Three more cards below Hero/About: Stats Counters (table rows: value, suffix, label, colour, auto-source, visible; drag order; max 6), Tech Marquee (TagInput saved into Hero `techMarquee`), Skills (Tabs per category, rows: icon select + name + visible, add/remove, drag order) with Visible switch key `skills`.

## Files
- `client/src/components/dashboard/hero-about/counters-card.tsx`
- `client/src/components/dashboard/hero-about/marquee-card.tsx`
- `client/src/components/dashboard/hero-about/skills-card.tsx`

## Spec
Counters & skills save through their own endpoints (create/update/delete/reorder) immediately per row action; marquee saves with the Hero form. Drag & drop: `@dnd-kit/sortable` on library `table` rows. Icon select: library `select` of ~20 lucide names from `lib/icons.ts`.

## Tasks
- [ ] **1.** Counters card.
- [ ] **2.** Marquee card.
- [ ] **3.** Skills card with tabs.
- [ ] **4.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Reordering skills changes the order on the public Skills section after revalidation.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
