# FS-26 — Performance + accessibility pass

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-16, FS-17, FS-18, FS-19, FS-20, FS-21, FS-22, FS-23, FS-24, FS-25
**Reference:** `seo.md` §1 · `ui-context.md` §6–7

## Goal
Hit Lighthouse targets on every public page.

## Files
- `(edits across client/src)`

## Spec
Targets (mobile): Performance ≥ 90, SEO = 100, Accessibility ≥ 95, Best Practices ≥ 95. Check: images `sizes` + Cloudinary `f_auto,q_auto`; only listed client islands are client components; fonts subset; heading order; `aria-label`s; contrast of muted text; focus visible; reduced motion; no CLS from images.

## Tasks
- [ ] **1.** Run Lighthouse on all public routes; record scores in progress-tracker notes.
- [ ] **2.** Fix issues found (only in public-site files).
- [ ] **3.** Run axe DevTools on Home, Blog detail, Contact.

## Acceptance
- Targets met on Home, Blog list, Blog detail, Projects, Contact.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
