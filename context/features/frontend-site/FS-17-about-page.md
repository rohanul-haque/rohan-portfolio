# FS-17 — About page

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-08, FS-10, FS-12
**Reference:** `reference/stitch/about.html` · design prompt 03

## Goal
`/about`: PageHeader (breadcrumb Home / About, H1 "About Rohanul Haque Rohan"), About (page variant), Journey, Team (optional), CTA band "Have a project in mind?" → Contact.

## Files
- `client/src/app/(site)/about/page.tsx`
- `client/src/components/site/cta-band.tsx`

## Spec
`CtaBand`: `bg-main` (or accent-yellow) bordered block, heading, one line, `Button` "Contact Me →". Metadata: title "About", canonical `/about`, OG type profile; JSON-LD `ProfilePage` + `BreadcrumbList` (`seo.md` §3).

## Tasks
- [ ] **1.** Build CtaBand.
- [ ] **2.** Build the page + metadata + JSON-LD.
- [ ] **3.** Visual QA.

## Acceptance
- First paragraph contains the full name; JSON-LD valid.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
