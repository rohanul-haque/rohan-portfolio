# FS-02 — Root layout, base metadata and site layout shell

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-01, DS-02
**Reference:** `seo.md` §2–3 · `reference/stitch/home.html` (page frame)

## Goal
Root `<html>` with fonts/theme, base `generateMetadata` from settings, Person + WebSite JSON-LD, and the `(site)` layout that wraps public pages with Navbar + Footer and a skip link.

## Files
- `client/src/app/layout.tsx`
- `client/src/app/(site)/layout.tsx`
- `client/src/components/seo/json-ld.tsx`
- `client/src/lib/seo.ts`

## Spec
- `generateMetadata()` in root layout uses `getSettings()`: `metadataBase`, title `{ default, template: "%s | Rohanul Haque Rohan" }`, description, keywords, authors, creator, `alternates.canonical "/"`, openGraph (type profile, siteName, images ogImage), twitter, robots, `verification` from env. See `seo.md` §2.
- `JsonLd` component: `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />`.
- `lib/seo.ts`: `buildPersonGraph(settings, hero, about, timeline)` → Person + WebSite graph (`seo.md` §3).
- `(site)/layout.tsx`: skip-to-content link, `<Navbar/>`, `<main id="main" className="bg-dot-grid">`, `<Footer/>`; renders the Person JSON-LD once.

## Tasks
- [x] **1.** Root layout metadata from settings.
- [x] **2.** JsonLd component + Person/WebSite builder.
- [x] **3.** (site) layout with placeholders for Navbar/Footer (filled in FS-03/05).

## Acceptance
- View-source of `/` shows title, description, OG tags and valid JSON-LD (Rich Results Test passes for Person).

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
