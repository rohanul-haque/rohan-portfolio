# Progress Tracker

The agent updates this file at the end of every feature (status, date, short note). Statuses: ⬜ Not started · 🟨 In progress · ✅ Done · ⛔ Blocked.

**Current phase:** 1 — MVP  ·  **Next feature:** BE-19

| # | ID | Feature | Phase | Status | Date | Notes |
|---|---|---|---|---|---|---|
| 1 | BE-01 | Monorepo + Express server bootstrap | 1 | ✅ | 2026-12-10 | Workspaces, shared constants, Express 5 app + health, Zod env |
| 2 | BE-02 | Database connection + core utilities | 1 | ✅ | 2026-12-10 | db, ApiError, validate, error handlers, paginate, slug, sanitiser, common schemas |
| 3 | BE-03 | On-demand revalidation service | 1 | ✅ | 2026-12-10 | revalidate() service, CACHE_TAGS + tag helpers |
| 4 | BE-04 | Admin model + first-admin seed script | 1 | ✅ | 2026-12-10 | Admin model, seedAdmin() upsert (bcrypt 12, pw min 12) |
| 5 | BE-05 | Auth: login, logout, me, change password | 1 | ✅ | 2026-12-10 | login (lockout, rate limit), logout, me, password, requireAuth, originCheck |
| 6 | BE-06 | Image/file upload to Cloudinary | 1 | ✅ | 2026-12-10 | Cloudinary upload/destroy, magic-byte checks, Media model |
| 7 | DS-01 | Create the Next.js client and initialise neobrutalism.dev | 1 | ✅ | 2026-12-10 | Next 16 client, neobrutalism init, palette + tokens, env.ts, TS pinned to 5.x |
| 8 | DS-02 | Fonts, dark mode, dot grid and rich-text prose styles | 1 | ✅ | 2026-12-10 | 3 fonts, next-themes, dot grid, 3px mobile shadow, reduced motion, .prose-brutal, utils |
| 9 | DS-03 | Install the neobrutalism.dev components used by the screens | 1 | ✅ | 2026-12-10 | 40 components via CLI; date-picker = popover+calendar recipe; /ui-kit dev page; Toaster in layout |
| 10 | DS-04 | Shared composition patterns (site + dashboard) | 1 | ✅ | 2026-12-10 | SectionContainer, SectionHeading, StickerBadge, PageHeader, EmptyState, DashboardPageHeader |
| 11 | FD-01 | Dashboard data layer, auth guard and session hook | 1 | ✅ | 2026-12-10 | adminApi/authApi, query client, Providers, proxy.ts guard, useMe, applyServerErrors |
| 12 | FD-02 | Login page | 1 | 🟨 | 2026-12-10 | Form + page done and API contract verified; visual QA (light/dark, desktop/tablet) still to do in a browser |
| 13 | FD-03 | Dashboard shell: sidebar + top bar | 1 | 🟨 | 2026-12-10 | Shell, nav, sidebar, topbar done and served; visual QA (light/dark, 768/1280) still to do in a browser |
| 14 | BE-07 | Site settings (identity, SEO, footer, socials, sections, contact info) | 1 | ✅ | 2026-12-10 | Singleton SiteSettings, public + admin routes, media cleanup, revalidate settings+home |
| 15 | FD-04 | Shared dashboard pieces | 1 | 🟨 | 2026-12-11 | 9 pieces built + on /ui-kit; typecheck/lint OK; real upload (needs Cloudinary keys + login) and click-through still to verify |
| 16 | FD-21 | Site Settings & Footer page | 1 | 🟨 | 2026-12-11 | Cards + form + save/reset built; PUT round-trip verified against API; visual QA and public-page effect (needs FS features) still to do |
| 17 | FD-22 | Change password card | 1 | 🟨 | 2026-12-11 | Card built, on Settings page; typecheck/lint OK; not clicked through in a browser (needs login + API) |
| 18 | BE-08 | Hero section data (+ tech marquee) | 1 | ✅ | 2026-12-11 | Hero singleton, GET/PUT /admin/hero, image cleanup, revalidate hero+home |
| 19 | BE-09 | Stats counters | 1 | ✅ | 2026-12-11 | Counter CRUD + reorder, max 6, listPublic() for BE-18 |
| 20 | BE-10 | About section data (paragraphs, CV, portrait) | 1 | ✅ | 2026-12-11 | About singleton, GET/PUT /admin/about, CV upload-or-URL, asset cleanup |
| 21 | BE-11 | Skills | 1 | ✅ | 2026-12-11 | Skill CRUD + per-category reorder, grouped listPublic() for BE-18 |
| 22 | BE-12 | Experience & Education timeline | 1 | ✅ | 2026-12-11 | Timeline CRUD + per-type reorder, {experience, education} shape, listPublic() |
| 23 | BE-13 | Core team members | 1 | ✅ | 2026-12-11 | Team CRUD + reorder, initials virtual, photo cleanup, listPublic() |
| 24 | BE-14 | Projects (case studies) | 1 | ✅ | 2026-12-11 | Project CRUD, counts, reorder, public list/detail/slugs; 19 tests. Mongoose sanitizeFilter needs `trusted()` for $lte/$ne/$nin (also fixed in slug util) |
| 25 | BE-15 | Blog posts (manual, Tiptap HTML) | 1 | ✅ | 2026-12-11 | Posts CRUD, sanitise+derive pipeline, public list (featured split)/detail/slugs, cookie-deduped view counter; 21 tests. Text index needs language_override (our `language` field) |
| 26 | BE-16 | Videos (added by link) | 1 | ✅ | 2026-12-11 | parseVideoUrl in shared (YouTube/FB/IG/LinkedIn/Vimeo), videos admin CRUD + counts, public list; 26 tests |
| 27 | BE-17 | Contact form + messages inbox + email reply | 1 | ✅ | 2026-12-11 | Contact submit (honeypot, 5/h limiter, async notify), admin inbox/reply via Resend (dev console fallback); 16 tests. Resend key + MAIL_FROM still empty locally |
| 28 | BE-18 | Public aggregate endpoints (home, about) | 1 | ✅ | 2026-12-11 | GET /public/home and /public/about; hidden sections → null; auto counters resolved; 9 tests. <150 ms target not timed (no seed data yet) |
| 29 | BE-20 | Seed default content from the Stitch screens | 1 | ✅ | 2026-12-11 | `npm run seed -w server -- --content [--reset]`; idempotent, never overwrites edits or touches Admin; 6 tests. Not run against the local DB |
| 30 | FS-01 | Public data layer + revalidate route | 1 | ✅ | 2026-12-11 | lib/api.ts + types/api.ts + /api/revalidate (401/400/200); verified end-to-end against the real API: dashboard write → stale once, fresh on the next request |
| 31 | FS-02 | Root layout, base metadata and site layout shell | 1 | ✅ | 2026-12-11 | Root generateMetadata from settings (fallback if API down), Person+WebSite JSON-LD, (site) layout with Navbar/Footer placeholders; `app/page.tsx` moved to `(site)/page.tsx`. Rich Results Test not run (localhost) |
| 32 | FS-03 | Navbar (desktop) + theme toggle | 1 | ⬜ |  |  |
| 33 | FS-04 | Mobile menu sheet | 1 | ⬜ |  |  |
| 34 | FS-05 | Footer + back-to-top | 1 | ⬜ |  |  |
| 35 | FS-06 | Hero section + tech marquee | 1 | ⬜ |  |  |
| 36 | FS-07 | Stats / counter section | 1 | ⬜ |  |  |
| 37 | FS-08 | About section | 1 | ⬜ |  |  |
| 38 | FS-09 | Skills section | 1 | ⬜ |  |  |
| 39 | FS-10 | Experience & Education timeline section | 1 | ⬜ |  |  |
| 40 | FS-11 | ProjectCard + Featured Projects section | 1 | ⬜ |  |  |
| 41 | FS-12 | Core Team section | 1 | ⬜ |  |  |
| 42 | FS-13 | PostCard + Latest Writings section | 1 | ⬜ |  |  |
| 43 | FS-14 | VideoCard + player dialog + Watch & Learn section | 1 | ⬜ |  |  |
| 44 | FS-15 | ContactForm + Contact section | 1 | ⬜ |  |  |
| 45 | FS-16 | Home page assembly | 1 | ⬜ |  |  |
| 46 | FS-17 | About page | 1 | ⬜ |  |  |
| 47 | FD-06 | Hero & About editor (hero + about cards + live preview) | 1 | ⬜ |  |  |
| 48 | FD-07 | Stats, marquee and skills cards (on Hero & About page) | 1 | ⬜ |  |  |
| 49 | FD-08 | Experience & Education list page | 1 | ⬜ |  |  |
| 50 | FD-09 | Experience & Education add/edit dialog | 1 | ⬜ |  |  |
| 51 | FD-10 | Core Team page | 1 | ⬜ |  |  |
| 52 | FD-11 | Core Team add/edit dialog | 1 | ⬜ |  |  |
| 53 | FD-12 | Projects manager table | 1 | ⬜ |  |  |
| 54 | FD-13 | Project add/edit dialog | 1 | ⬜ |  |  |
| 55 | FD-14 | Blog posts table | 1 | ⬜ |  |  |
| 56 | FD-15 | Rich-text editor (Tiptap) | 1 | ⬜ |  |  |
| 57 | FD-16 | Write / Edit Blog Post dialog | 1 | ⬜ |  |  |
| 58 | FD-17 | Watch & Learn manager | 1 | ⬜ |  |  |
| 59 | FD-18 | Add / Edit Video dialog (paste link) | 1 | ⬜ |  |  |
| 60 | FD-19 | Contact & Messages inbox | 1 | ⬜ |  |  |
| 61 | FD-20 | Public contact settings card | 1 | ⬜ |  |  |
| 62 | FS-18 | Projects list page | 1 | ⬜ |  |  |
| 63 | FS-19 | Project detail (case study) page | 1 | ⬜ |  |  |
| 64 | FS-20 | Blog list page | 1 | ⬜ |  |  |
| 65 | FS-21 | Blog article page | 1 | ⬜ |  |  |
| 66 | FS-22 | Videos page | 1 | ⬜ |  |  |
| 67 | FS-23 | Contact page | 1 | ⬜ |  |  |
| 68 | FS-24 | 404 and error pages | 1 | ⬜ |  |  |
| 69 | FS-25 | SEO files: sitemap, robots, manifest, OG images | 1 | ⬜ |  |  |
| 70 | BE-19 | Dashboard stats (Overview) | 1 | ⬜ |  |  |
| 71 | FD-05 | Overview page | 1 | ⬜ |  |  |
| 72 | FS-26 | Performance + accessibility pass | 1 | ⬜ |  |  |
| 73 | OPS-01 | Deployment + CI | 1 | ⬜ |  |  |
| 74 | OPS-02 | SEO launch checklist (owner tasks) | 1 | ⬜ |  |  |
| 75 | BE-21 | Self-hosted page-view analytics (Overview traffic card) | 2 | ⬜ |  |  |

## Lighthouse scores (fill in at FS-26)
| Page | Perf | A11y | Best | SEO |
|---|---|---|---|---|
| / |  |  |  |  |
| /blog |  |  |  |  |
| /blog/[slug] |  |  |  |  |
| /projects |  |  |  |  |
| /contact |  |  |  |  |

## Decisions log
Add a line when a decision in `project-overview.md` changes.

| Date | Decision | By |
|---|---|---|
