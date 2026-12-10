# FS-06 — Hero section + tech marquee

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** DS-04, FS-01
**Reference:** `reference/stitch/home.html` #home (+ mobile: portrait first) · design prompt 02 §1

## Goal
Two-column hero: greeting badge, H1 name, Bangla name, rotating role, intro, Download CV + Contact Me buttons, portrait image card with stickers; marquee strip below.

## Files
- `client/src/components/sections/hero.tsx`
- `client/src/components/sections/rotating-roles.tsx`
- `client/src/components/sections/tech-marquee.tsx`

## Spec
Props: `hero`, `about.cv`, `availableForWork`.
- `Badge` "👋 Hello, I'm" (`hero.greeting`); `<h1>` `hero.name` (display-lg / mobile size); `<p lang="bn" className="font-bangla">` `hero.nameBn`.
- `RotatingRoles` (client, small): cycles `hero.roles` every 2.5s with `aria-live="polite"`; static first role when reduced motion.
- Intro paragraph; `Button` primary (`primaryCta`, Download CV uses `about.cv.url` with `download` when the href is `#cv`/empty) and `Button` neutral (`secondaryCta`).
- Right: `Image Card` with `next/image` (`priority`, alt "Rohanul Haque Rohan — MERN Stack Developer"), wrapper `rotate-2`; `StickerBadge`s ("3+ Years", "Bangladesh 🇧🇩", "⭐ Open to work" when available).
- `TechMarquee`: library `Marquee` with `hero.techMarquee` items separated by ✱; hidden if empty.

## Tasks
- [ ] **1.** Build RotatingRoles.
- [ ] **2.** Build TechMarquee.
- [ ] **3.** Build Hero (desktop two columns, mobile stacked with portrait first).
- [ ] **4.** Render nothing when the section flag is off (parent passes `null`).
- [ ] **5.** Check against the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- LCP element is the portrait or H1; no layout shift.
- H1 text is exactly the name from the DB.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
