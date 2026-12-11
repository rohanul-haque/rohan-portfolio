# FS-05 — Footer + back-to-top

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-02
**Reference:** `reference/stitch/home.html` footer · design-system md "Global Footer"

## Goal
`bg-main` footer with 3 columns (logo + bio, quick links, connect socials + email) and bottom bar (copyright + round back-to-top).

## Files
- `client/src/components/site/footer.tsx`
- `client/src/components/site/social-links.tsx`
- `client/src/components/site/back-to-top.tsx`

## Spec
- `SocialLinks` renders icon `Button`s only for filled socials (facebook, linkedin, instagram, github, youtube, x) with `aria-label="Rohanul Haque Rohan on GitHub"`, `rel="me noopener noreferrer"`, `target="_blank"`, + mail link.
- Copyright from `settings.footer.copyright`; bio from `settings.footer.bio`.
- `BackToTop` (client): 44×44 `rounded-full` icon Button, smooth scroll (instant when reduced motion).

## Tasks
- [x] **1.** Build SocialLinks (reused by Contact and mobile menu).
- [x] **2.** Build Footer.
- [x] **3.** Build BackToTop.

## Acceptance
- Empty social URL → no icon rendered.
- Matches Stitch footer light/dark.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
