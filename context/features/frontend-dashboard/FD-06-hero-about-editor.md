# FD-06 — Hero & About editor (hero + about cards + live preview)

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-04, BE-08, BE-10, FS-06, FS-08
**Reference:** `reference/stitch/admin-hero-about.html`

## Goal
Two editor cards (Hero, About) each with a Visible switch, and a sticky "Live Mini-Preview — Synced" panel that renders the real public Hero/About components from form state. One "Save Hero & About" button.

## Files
- `client/src/app/dashboard/hero-about/page.tsx`
- `client/src/components/dashboard/hero-about/hero-form-card.tsx`
- `client/src/components/dashboard/hero-about/about-form-card.tsx`
- `client/src/components/dashboard/hero-about/live-preview.tsx`

## Spec
Hero card fields: Greeting Badge, Full Name, Bangla Name, Rotating Roles (`TagInput`), Hero Intro, Primary CTA Label + Link, Secondary CTA Label + Link, Hero Portrait (`ImageUploader` folder hero). Visible switch key `hero`.
About card: Paragraph 1..n (add up to 4), CV File / URL (`FileUploader`), "See Work" link, About Portrait (`ImageUploader` folder about). Visible switch key `about`.
Save: `PUT /admin/hero` and `PUT /admin/about` in parallel; toast; reset dirty state. Preview: scaled render of `<Hero>`/`<About>` from `form.watch()` (desktop xl only; a "Preview" toggle below xl).

## Tasks
- [ ] **1.** Hero form card.
- [ ] **2.** About form card.
- [ ] **3.** Live preview panel.
- [ ] **4.** Page with save + dirty guard.
- [ ] **5.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Typing in the intro updates the preview instantly; after Save the public Home updates within seconds.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
