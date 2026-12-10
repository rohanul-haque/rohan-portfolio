# BE-08 — Hero section data (+ tech marquee)

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-07
**Reference:** `reference/stitch/admin-hero-about.html` (Hero card) · `reference/stitch/home.html` #home

## Goal
Singleton Hero content: greeting, name, Bangla name, rotating roles, intro, two CTAs, portrait, marquee items.

## Files
- `shared/src/schemas/hero.ts`
- `server/src/models/Hero.ts`
- `server/src/services/hero.service.ts`
- `server/src/routes/admin/hero.routes.ts`

## Spec
```ts
Hero { greeting: "Hello, I'm", name: "Rohanul Haque Rohan", nameBn?: "রোহানুল হক রোহান",
       roles: string[] /* rotating words, max 5 */, intro: string /* 20–300 */,
       primaryCta: { label, href }, secondaryCta: { label, href }, image?: MediaRef,
       techMarquee: string[] /* max 20, each ≤24 */ }
```
`heroUpdateSchema` mirrors it (`href` accepts `#anchor`, `/path`, or URL). `GET/PUT /admin/hero`; revalidate `hero`,`home`. Public data is served through `/public/home` (BE-18).

## Tasks
- [ ] **1.** Schema in shared.
- [ ] **2.** Model (singleton, created with defaults).
- [ ] **3.** Service + routes (replace image → destroy old).
- [ ] **4.** Tests.

## Acceptance
- PUT with intro of 10 chars → 400 with field error on `intro`.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
