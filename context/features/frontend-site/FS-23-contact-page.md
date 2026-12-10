# FS-23 — Contact page

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-15
**Reference:** `reference/stitch/contact.html` · design prompt 07A

## Goal
`/contact`: PageHeader "Contact Me" + Bangla line "চলুন কথা বলি — Let's talk about your next build." + availability sticker; left info cards (response SLA badge, email, phone/WhatsApp, location + timezone, optional booking link); right ContactForm with budget.

## Files
- `client/src/app/(site)/contact/page.tsx`

## Spec
Data from `getSettings()` (`contact`, `availableForWork`, socials). `ContactForm showBudget`. Metadata title "Contact".

## Tasks
- [ ] **1.** Build the page.
- [ ] **2.** Visual QA vs the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- All states from the Stitch contact screen reproducible (error, success toast).

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
