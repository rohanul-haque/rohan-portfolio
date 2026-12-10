# FS-04 — Mobile menu sheet

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-03
**Reference:** `reference/stitch/home-mobile.html` (#mobile-nav-drawer)

## Goal
Below md: hamburger opens a `Sheet` with big stacked links, socials row and Hire Me.

## Files
- `client/src/components/site/mobile-menu.tsx`

## Spec
Client component. Trigger: icon `Button` (`aria-label="Open menu"`). `Sheet` side right. Links: Home, About, Skills (`/#skills`), Journey (`/#journey`), Projects, Team (`/#team`), Blog, Videos, Hire Me (`/contact`, main Button). Hide anchors whose section is hidden (`settings.sections`). Close on link click. Socials row from settings.

## Tasks
- [ ] **1.** Build the sheet with links and socials.
- [ ] **2.** Wire into Navbar for <md.
- [ ] **3.** Keyboard: focus trap + Esc (library handles; verify).

## Acceptance
- At 375px the drawer matches `home-mobile.html`; tapping a link closes it and scrolls to the anchor.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
