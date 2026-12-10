# BE-10 — About section data (paragraphs, CV, portrait)

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-07
**Reference:** `reference/stitch/admin-hero-about.html` (About card) · `reference/stitch/about.html`

## Goal
Singleton About content used on Home #about and /about.

## Files
- `shared/src/schemas/about.ts`
- `server/src/models/About.ts`
- `server/src/services/about.service.ts`
- `server/src/routes/admin/about.routes.ts`

## Spec
```ts
About { heading: "About Me", paragraphs: string[] /* 1–4, each 10–600 */, image?: MediaRef,
        cv?: { url: string, publicId?: string, fileName?: string }, seeWorkHref: "#projects" }
```
`GET/PUT /admin/about`; replacing image/CV destroys the old asset; revalidate `about`,`home`.

## Tasks
- [ ] **1.** Schema in shared.
- [ ] **2.** Singleton model.
- [ ] **3.** Service + routes.
- [ ] **4.** Tests.

## Acceptance
- CV can be either an uploaded PDF (`publicId` set) or an external URL.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
