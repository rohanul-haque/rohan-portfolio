# Features Index & Build Order

Each file = one small, self-contained unit (backend, frontend or design system). Implement them **in this order**; every file lists its `Depends on`.

Prompt: `Read AGENT.md. Implement context/features/<folder>/<file> exactly.`

| Prefix | Folder | Meaning |
|---|---|---|
| `DS` | `design-system/` | neobrutalism.dev setup, tokens, fonts, shared compositions |
| `BE` | `backend/` | server + shared Zod schemas, one resource or concern per file |
| `FS` | `frontend-site/` | public site: one layout piece, section, card or page per file |
| `FD` | `frontend-dashboard/` | RHR Admin: one screen, dialog or shared piece per file |
| `OPS` | `ops/` | deployment, CI, SEO launch |

## Stage 1 — Server foundation & auth

| # | ID | Feature | Depends on | File |
|---|---|---|---|---|
| 1 | **BE-01** | Monorepo + Express server bootstrap | none | [`backend/BE-01-monorepo-and-server-bootstrap.md`](backend/BE-01-monorepo-and-server-bootstrap.md) |
| 2 | **BE-02** | Database connection + core utilities | BE-01 | [`backend/BE-02-core-utils-and-database.md`](backend/BE-02-core-utils-and-database.md) |
| 3 | **BE-03** | On-demand revalidation service | BE-02 | [`backend/BE-03-revalidate-service.md`](backend/BE-03-revalidate-service.md) |
| 4 | **BE-04** | Admin model + first-admin seed script | BE-02 | [`backend/BE-04-admin-model-and-seed.md`](backend/BE-04-admin-model-and-seed.md) |
| 5 | **BE-05** | Auth: login, logout, me, change password | BE-04 | [`backend/BE-05-auth.md`](backend/BE-05-auth.md) |
| 6 | **BE-06** | Image/file upload to Cloudinary | BE-05 | [`backend/BE-06-media-upload.md`](backend/BE-06-media-upload.md) |

## Stage 2 — Design system

| # | ID | Feature | Depends on | File |
|---|---|---|---|---|
| 7 | **DS-01** | Create the Next.js client and initialise neobrutalism.dev | BE-01 | [`design-system/DS-01-client-app-and-neobrutalism-init.md`](design-system/DS-01-client-app-and-neobrutalism-init.md) |
| 8 | **DS-02** | Fonts, dark mode, dot grid and rich-text prose styles | DS-01 | [`design-system/DS-02-fonts-theme-and-global-styles.md`](design-system/DS-02-fonts-theme-and-global-styles.md) |
| 9 | **DS-03** | Install the neobrutalism.dev components used by the screens | DS-01 | [`design-system/DS-03-install-library-components.md`](design-system/DS-03-install-library-components.md) |
| 10 | **DS-04** | Shared composition patterns (site + dashboard) | DS-02, DS-03 | [`design-system/DS-04-composition-patterns.md`](design-system/DS-04-composition-patterns.md) |

## Stage 3 — Dashboard foundation + settings

| # | ID | Feature | Depends on | File |
|---|---|---|---|---|
| 11 | **FD-01** | Dashboard data layer, auth guard and session hook | DS-03, BE-05 | [`frontend-dashboard/FD-01-dashboard-data-layer-and-guard.md`](frontend-dashboard/FD-01-dashboard-data-layer-and-guard.md) |
| 12 | **FD-02** | Login page | FD-01 | [`frontend-dashboard/FD-02-login-page.md`](frontend-dashboard/FD-02-login-page.md) |
| 13 | **FD-03** | Dashboard shell: sidebar + top bar | FD-01 | [`frontend-dashboard/FD-03-dashboard-shell.md`](frontend-dashboard/FD-03-dashboard-shell.md) |
| 14 | **BE-07** | Site settings (identity, SEO, footer, socials, sections, contact info) | BE-06, BE-03 | [`backend/BE-07-site-settings.md`](backend/BE-07-site-settings.md) |
| 15 | **FD-04** | Shared dashboard pieces | FD-03, BE-06, BE-07 | [`frontend-dashboard/FD-04-dashboard-shared-pieces.md`](frontend-dashboard/FD-04-dashboard-shared-pieces.md) |
| 16 | **FD-21** | Site Settings & Footer page | FD-04, BE-07 | [`frontend-dashboard/FD-21-site-settings-page.md`](frontend-dashboard/FD-21-site-settings-page.md) |
| 17 | **FD-22** | Change password card | FD-21 | [`frontend-dashboard/FD-22-change-password-card.md`](frontend-dashboard/FD-22-change-password-card.md) |

## Stage 4 — Content API

| # | ID | Feature | Depends on | File |
|---|---|---|---|---|
| 18 | **BE-08** | Hero section data (+ tech marquee) | BE-07 | [`backend/BE-08-hero.md`](backend/BE-08-hero.md) |
| 19 | **BE-09** | Stats counters | BE-07 | [`backend/BE-09-counters.md`](backend/BE-09-counters.md) |
| 20 | **BE-10** | About section data (paragraphs, CV, portrait) | BE-07 | [`backend/BE-10-about.md`](backend/BE-10-about.md) |
| 21 | **BE-11** | Skills | BE-07 | [`backend/BE-11-skills.md`](backend/BE-11-skills.md) |
| 22 | **BE-12** | Experience & Education timeline | BE-07 | [`backend/BE-12-timeline.md`](backend/BE-12-timeline.md) |
| 23 | **BE-13** | Core team members | BE-07 | [`backend/BE-13-team.md`](backend/BE-13-team.md) |
| 24 | **BE-14** | Projects (case studies) | BE-07 | [`backend/BE-14-projects.md`](backend/BE-14-projects.md) |
| 25 | **BE-15** | Blog posts (manual, Tiptap HTML) | BE-07 | [`backend/BE-15-posts.md`](backend/BE-15-posts.md) |
| 26 | **BE-16** | Videos (added by link) | BE-07 | [`backend/BE-16-videos.md`](backend/BE-16-videos.md) |
| 27 | **BE-17** | Contact form + messages inbox + email reply | BE-07 | [`backend/BE-17-contact-messages.md`](backend/BE-17-contact-messages.md) |
| 28 | **BE-18** | Public aggregate endpoints (home, about) | BE-08, BE-09, BE-10, BE-11, BE-12, BE-13, BE-14, BE-15, BE-16 | [`backend/BE-18-public-aggregates.md`](backend/BE-18-public-aggregates.md) |
| 29 | **BE-20** | Seed default content from the Stitch screens | BE-18 | [`backend/BE-20-seed-content.md`](backend/BE-20-seed-content.md) |

## Stage 5 — Public site shell & Home sections

| # | ID | Feature | Depends on | File |
|---|---|---|---|---|
| 30 | **FS-01** | Public data layer + revalidate route | DS-01, BE-18 | [`frontend-site/FS-01-public-api-layer.md`](frontend-site/FS-01-public-api-layer.md) |
| 31 | **FS-02** | Root layout, base metadata and site layout shell | FS-01, DS-02 | [`frontend-site/FS-02-root-and-site-layout.md`](frontend-site/FS-02-root-and-site-layout.md) |
| 32 | **FS-03** | Navbar (desktop) + theme toggle | FS-02, DS-04 | [`frontend-site/FS-03-navbar.md`](frontend-site/FS-03-navbar.md) |
| 33 | **FS-04** | Mobile menu sheet | FS-03 | [`frontend-site/FS-04-mobile-menu.md`](frontend-site/FS-04-mobile-menu.md) |
| 34 | **FS-05** | Footer + back-to-top | FS-02 | [`frontend-site/FS-05-footer.md`](frontend-site/FS-05-footer.md) |
| 35 | **FS-06** | Hero section + tech marquee | DS-04, FS-01 | [`frontend-site/FS-06-hero-section.md`](frontend-site/FS-06-hero-section.md) |
| 36 | **FS-07** | Stats / counter section | DS-04, FS-01 | [`frontend-site/FS-07-stats-section.md`](frontend-site/FS-07-stats-section.md) |
| 37 | **FS-08** | About section | DS-04, FS-01 | [`frontend-site/FS-08-about-section.md`](frontend-site/FS-08-about-section.md) |
| 38 | **FS-09** | Skills section | DS-04, FS-01 | [`frontend-site/FS-09-skills-section.md`](frontend-site/FS-09-skills-section.md) |
| 39 | **FS-10** | Experience & Education timeline section | DS-04, FS-01 | [`frontend-site/FS-10-journey-section.md`](frontend-site/FS-10-journey-section.md) |
| 40 | **FS-11** | ProjectCard + Featured Projects section | FS-06 | [`frontend-site/FS-11-project-card-and-home-projects.md`](frontend-site/FS-11-project-card-and-home-projects.md) |
| 41 | **FS-12** | Core Team section | DS-04, FS-01 | [`frontend-site/FS-12-team-section.md`](frontend-site/FS-12-team-section.md) |
| 42 | **FS-13** | PostCard + Latest Writings section | FS-06 | [`frontend-site/FS-13-post-card-and-home-blog.md`](frontend-site/FS-13-post-card-and-home-blog.md) |
| 43 | **FS-14** | VideoCard + player dialog + Watch & Learn section | FS-06, BE-16 | [`frontend-site/FS-14-video-card-dialog-and-home-videos.md`](frontend-site/FS-14-video-card-dialog-and-home-videos.md) |
| 44 | **FS-15** | ContactForm + Contact section | DS-04, BE-17 | [`frontend-site/FS-15-contact-form-and-home-contact.md`](frontend-site/FS-15-contact-form-and-home-contact.md) |
| 45 | **FS-16** | Home page assembly | FS-03, FS-04, FS-05, FS-06, FS-07, FS-08, FS-09, FS-10, FS-11, FS-12, FS-13, FS-14, FS-15 | [`frontend-site/FS-16-home-page.md`](frontend-site/FS-16-home-page.md) |
| 46 | **FS-17** | About page | FS-08, FS-10, FS-12 | [`frontend-site/FS-17-about-page.md`](frontend-site/FS-17-about-page.md) |

## Stage 6 — Dashboard editors

| # | ID | Feature | Depends on | File |
|---|---|---|---|---|
| 47 | **FD-06** | Hero & About editor (hero + about cards + live preview) | FD-04, BE-08, BE-10, FS-06, FS-08 | [`frontend-dashboard/FD-06-hero-about-editor.md`](frontend-dashboard/FD-06-hero-about-editor.md) |
| 48 | **FD-07** | Stats, marquee and skills cards (on Hero & About page) | FD-06, BE-09, BE-11 | [`frontend-dashboard/FD-07-stats-marquee-skills-editor.md`](frontend-dashboard/FD-07-stats-marquee-skills-editor.md) |
| 49 | **FD-08** | Experience & Education list page | FD-04, BE-12 | [`frontend-dashboard/FD-08-experience-list.md`](frontend-dashboard/FD-08-experience-list.md) |
| 50 | **FD-09** | Experience & Education add/edit dialog | FD-08 | [`frontend-dashboard/FD-09-experience-dialog.md`](frontend-dashboard/FD-09-experience-dialog.md) |
| 51 | **FD-10** | Core Team page | FD-04, BE-13 | [`frontend-dashboard/FD-10-team-list.md`](frontend-dashboard/FD-10-team-list.md) |
| 52 | **FD-11** | Core Team add/edit dialog | FD-10 | [`frontend-dashboard/FD-11-team-dialog.md`](frontend-dashboard/FD-11-team-dialog.md) |
| 53 | **FD-12** | Projects manager table | FD-04, BE-14 | [`frontend-dashboard/FD-12-projects-table.md`](frontend-dashboard/FD-12-projects-table.md) |
| 54 | **FD-13** | Project add/edit dialog | FD-12 | [`frontend-dashboard/FD-13-project-dialog.md`](frontend-dashboard/FD-13-project-dialog.md) |
| 55 | **FD-14** | Blog posts table | FD-04, BE-15 | [`frontend-dashboard/FD-14-blog-table.md`](frontend-dashboard/FD-14-blog-table.md) |
| 56 | **FD-15** | Rich-text editor (Tiptap) | DS-02, DS-03 | [`frontend-dashboard/FD-15-tiptap-editor.md`](frontend-dashboard/FD-15-tiptap-editor.md) |
| 57 | **FD-16** | Write / Edit Blog Post dialog | FD-14, FD-15 | [`frontend-dashboard/FD-16-blog-post-dialog.md`](frontend-dashboard/FD-16-blog-post-dialog.md) |
| 58 | **FD-17** | Watch & Learn manager | FD-04, BE-16 | [`frontend-dashboard/FD-17-videos-grid.md`](frontend-dashboard/FD-17-videos-grid.md) |
| 59 | **FD-18** | Add / Edit Video dialog (paste link) | FD-17 | [`frontend-dashboard/FD-18-video-dialog.md`](frontend-dashboard/FD-18-video-dialog.md) |
| 60 | **FD-19** | Contact & Messages inbox | FD-04, BE-17 | [`frontend-dashboard/FD-19-messages-inbox.md`](frontend-dashboard/FD-19-messages-inbox.md) |
| 61 | **FD-20** | Public contact settings card | FD-19 | [`frontend-dashboard/FD-20-contact-settings-card.md`](frontend-dashboard/FD-20-contact-settings-card.md) |

## Stage 7 — Public pages, SEO & Overview

| # | ID | Feature | Depends on | File |
|---|---|---|---|---|
| 62 | **FS-18** | Projects list page | FS-11, DS-04 | [`frontend-site/FS-18-projects-list-page.md`](frontend-site/FS-18-projects-list-page.md) |
| 63 | **FS-19** | Project detail (case study) page | FS-11 | [`frontend-site/FS-19-project-detail-page.md`](frontend-site/FS-19-project-detail-page.md) |
| 64 | **FS-20** | Blog list page | FS-13, FS-18 | [`frontend-site/FS-20-blog-list-page.md`](frontend-site/FS-20-blog-list-page.md) |
| 65 | **FS-21** | Blog article page | FS-13, DS-02 | [`frontend-site/FS-21-blog-detail-page.md`](frontend-site/FS-21-blog-detail-page.md) |
| 66 | **FS-22** | Videos page | FS-14, FS-18 | [`frontend-site/FS-22-videos-page.md`](frontend-site/FS-22-videos-page.md) |
| 67 | **FS-23** | Contact page | FS-15 | [`frontend-site/FS-23-contact-page.md`](frontend-site/FS-23-contact-page.md) |
| 68 | **FS-24** | 404 and error pages | FS-02 | [`frontend-site/FS-24-not-found-and-error.md`](frontend-site/FS-24-not-found-and-error.md) |
| 69 | **FS-25** | SEO files: sitemap, robots, manifest, OG images | FS-19, FS-21 | [`frontend-site/FS-25-seo-files.md`](frontend-site/FS-25-seo-files.md) |
| 70 | **BE-19** | Dashboard stats (Overview) | BE-17, BE-18 | [`backend/BE-19-dashboard-stats.md`](backend/BE-19-dashboard-stats.md) |
| 71 | **FD-05** | Overview page | FD-04, BE-19 | [`frontend-dashboard/FD-05-overview-page.md`](frontend-dashboard/FD-05-overview-page.md) |
| 72 | **FS-26** | Performance + accessibility pass | FS-16, FS-17, FS-18, FS-19, FS-20, FS-21, FS-22, FS-23, FS-24, FS-25 | [`frontend-site/FS-26-performance-and-a11y-pass.md`](frontend-site/FS-26-performance-and-a11y-pass.md) |

## Stage 8 — Launch

| # | ID | Feature | Depends on | File |
|---|---|---|---|---|
| 73 | **OPS-01** | Deployment + CI | FS-26, FD-22, BE-20 | [`ops/OPS-01-deployment-and-ci.md`](ops/OPS-01-deployment-and-ci.md) |
| 74 | **OPS-02** | SEO launch checklist (owner tasks) | OPS-01 | [`ops/OPS-02-seo-launch-checklist.md`](ops/OPS-02-seo-launch-checklist.md) |

## Phase 2 (later)

| # | ID | Feature | Depends on | File |
|---|---|---|---|---|
| 75 | **BE-21** | Self-hosted page-view analytics (Overview traffic card) | BE-19 | [`backend/BE-21-pageview-analytics.md`](backend/BE-21-pageview-analytics.md) |

## Not planned now (future)
Social import (archive / link / auto-sync / bookmarklet), Claude AI normaliser and Content Inbox — see `reference/original-server-README.md` §6–8. They'll get their own feature files if Rohan decides to build them.
