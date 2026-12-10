# FD-21 — Site Settings & Footer page

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-04, BE-07
**Reference:** `reference/stitch/admin-settings.html`

## Goal
Header ("Live Config", Reset Defaults, Save Settings) and cards: Site Identity & SEO Metadata (Site Title 70 counter, Navbar Brand Label, Brand logo, Canonical URL, Default Meta Description 160 counter, Keywords + Alternate names TagInputs, Google/Bing verification), Footer & Availability (Footer Bio, Copyright, Available for Work switch), Social & Profile Links (Facebook, Instagram, LinkedIn, GitHub, YouTube, X — "N Links" chip), Open Graph Preview (1200×630 uploader + live link-preview mock).

## Files
- `client/src/app/dashboard/settings/page.tsx`
- `client/src/components/dashboard/settings/identity-seo-card.tsx`
- `client/src/components/dashboard/settings/footer-card.tsx`
- `client/src/components/dashboard/settings/socials-card.tsx`
- `client/src/components/dashboard/settings/og-card.tsx`

## Spec
One RHF form (`settingsUpdateSchema`) across cards; Save disabled until dirty; Reset Defaults → `alert-dialog` → `POST /admin/settings/reset` → `form.reset(data)`.

## Tasks
- [ ] **1.** Cards.
- [ ] **2.** Form wiring + save + reset.
- [ ] **3.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Footer text and socials change on every public page after save; meta description > 160 blocks save.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
