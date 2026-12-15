# Project Overview

## Owner & goal

**Rohanul Haque Rohan (রোহানুল হক রোহান)** — MERN Stack Developer, Dhaka, Bangladesh. Spelling used everywhere: **"Rohanul Haque Rohan"** (full form "Md. Rohanul Haque Rohan"). One spelling across site, socials and schema — it matters for SEO.
Goals: (1) recruiters/clients understand who he is within 5 seconds, (2) every piece of content is editable from a private dashboard, (3) rank first for his name.
Audience: tech recruiters, engineering leads, freelance clients, developers.

## The UI source of truth

The **Stitch HTML screens** in `reference/stitch/` define how every page looks. They were designed from the prompts in `reference/CLAUDE_DESIGN_PROMPTS.md` and built from neobrutalism.dev components. Where a prompt and a Stitch screen differ, **the Stitch screen wins**.

## Public site (`client/src/app/(site)`)

Navbar: Home, About, Projects, Blog, Videos, Contact + theme toggle + "Hire Me". Mobile: hamburger → sheet with Home, About, Skills, Journey, Projects, Team, Blog, Videos, Hire Me.

| Route              | Content                                                                                                                                                                                                                                                            | Stitch screen                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| `/`                | Hero (#home) → tech Marquee → Stats/Counter (#stats) → About (#about) → Skills (#skills) → Experience & Education (#journey) → Featured Projects (#projects) → Core Team (#team) → Latest Writings (#blog) → Watch & Learn (#videos) → Contact (#contact) → Footer | `home.html`, `home-mobile.html`, `home-dark.html` |
| `/about`           | Breadcrumb, H1, About block, Journey timeline, CTA band "Have a project in mind?"                                                                                                                                                                                  | `about.html`                                      |
| `/projects`        | H1 + count badge, search, category tabs, sort, 12-card grid, pagination, empty + skeleton states                                                                                                                                                                   | `projects.html`                                   |
| `/projects/[slug]` | Case study: back link, title, summary, Live Demo / Source Code, cover, Problem, Solution, Key Features, Related Projects                                                                                                                                           | `project-detail.html`                             |
| `/blog`            | Search, source tabs (All/LinkedIn/Facebook/Original), featured post, 12-card grid, pagination, empty + skeleton                                                                                                                                                    | `blog.html`                                       |
| `/blog/[slug]`     | Back link, title, author row (read time, date, views), Share (FB/IG/LinkedIn), cover, rich-text body, Related Posts                                                                                                                                                | `blog-detail.html`                                |
| `/videos`          | H1 + count, 12 video cards (platform + duration badge, play), pagination; click → dialog player                                                                                                                                                                    | `videos.html`                                     |
| `/contact`         | Bangla tagline, availability sticker, info cards, form (name, email, subject, budget, message 0/1000), toast                                                                                                                                                       | `contact.html`                                    |
| 404                | Sticker, huge 404, Go Home / Read the Blog                                                                                                                                                                                                                         | `not-found.html`                                  |

## Dashboard — RHR Admin (`client/src/app/dashboard`, noindex)

Sidebar (exactly as Stitch, 9 items): Overview · Hero & About · Experience & Education · Projects · Core Team · Blog Posts · Watch & Learn · Contact & Messages (unread badge) · Site Settings & Footer. Bottom: admin avatar + logout. Top bar: breadcrumb "RHR Admin / Page", theme toggle, View Live Site, profile pill.

| Route                   | Screen                                                                                                         | Stitch screen                      |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `/dashboard/login`      | Login                                                                                                          | `admin-login.html`                 |
| `/dashboard`            | Overview: 8 KPI cards, content-per-month chart, traffic card (phase 2), recent messages table, sections status | `admin-overview.html`              |
| `/dashboard/hero-about` | Hero card + About card + live mini-preview (+ Stats, Marquee, Skills cards — see D6)                           | `admin-hero-about.html`            |
| `/dashboard/experience` | Work + Education lists, add/edit dialog                                                                        | `admin-experience.html` + `-modal` |
| `/dashboard/projects`   | Tabs with counts, search, sortable table, featured toggle, add/edit dialog                                     | `admin-projects.html` + `-modal`   |
| `/dashboard/team`       | Member cards, add/edit dialog                                                                                  | `admin-team.html` + `-modal`       |
| `/dashboard/blog`       | Tabs, search, table with pin, write/edit dialog with **Tiptap** editor                                         | `admin-blog.html` + `-modal`       |
| `/dashboard/videos`     | Tabs, search, video cards, add/edit dialog (paste link)                                                        | `admin-videos.html` + `-modal`     |
| `/dashboard/messages`   | Inbox list, reader + quick reply, public contact settings                                                      | `admin-messages.html`              |
| `/dashboard/settings`   | Site identity & SEO, footer & availability, socials, OG image, change password                                 | `admin-settings.html`              |

Every editor page has a **Show Section** switch (section visibility on the public site).

## Phases

| Phase                        | Scope                                                                                                                                                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1 — MVP**                  | Everything above except the Overview traffic card                                                                                                                                                                                          |
| **2 — Nice to have**         | Self-hosted page-view analytics for the Overview traffic card, section re-ordering, dynamic OG images per post                                                                                                                             |
| **Future (not planned now)** | Social import (Facebook/LinkedIn/Instagram archive + link import), Claude AI normaliser, Content Inbox, auto-sync, bookmarklet — described in `reference/original-*-README.md`. Do **not** build any of it unless a new feature file asks. |

## Decisions (change here if wrong, then tell the agent)

| #   | Decision                                                                                                                                                                                          | Source                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | -------------- |
| D1  | Dashboard route `/dashboard`, brand "RHR Admin"                                                                                                                                                   | original README + Stitch                                                                |
| D2  | Two independent apps `client/` and `server/` (no workspaces); shared Zod schemas + constants are copied into `server/src/shared` and `client/src/shared` so the two apps can be hosted separately | changed 2026-12-14 at the owner's request (was npm workspaces with a `shared/` package) |
| D3  | Blog body written with **Tiptap**, stored as HTML, **sanitised on the server** (`sanitize-html` allow-list) and rendered with library-matching prose styles                                       | Rohan                                                                                   |
| D4  | Posts, projects, videos: `status: "draft"                                                                                                                                                         | "published"`, plus `publishedAt` (future date = scheduled)                              | Stitch                                                              |
| D5  | Blog "source" badge = `original                                                                                                                                                                   | linkedin                                                                                | facebook`label + optional`originalUrl`; content is typed in by hand | Stitch + Rohan |
| D6  | Skills, Stats counters and tech marquee have no Stitch admin screen → added as extra cards on Hero & About, styled like the Hero card                                                             | gap                                                                                     |
| D7  | Counters: manual value + optional `autoSource` (projects/posts/videos count)                                                                                                                      | original README                                                                         |
| D8  | Videos are added by link; platform + embed URL detected from the URL; thumbnail auto (YouTube) or uploaded                                                                                        | Rohan                                                                                   |
| D9  | Auth: bcrypt cost 12, JWT 7 days in httpOnly cookie `token`                                                                                                                                       | original README                                                                         |
| D10 | Hosting: Vercel (client) + Render/Railway/VPS (server) + Atlas + Cloudinary + Gmail (Nodemailer); API on `api.<domain>`                                                                           | original README                                                                         |
| D11 | Gaps fixed vs Stitch: team `bio` field, contact `phone`, all 6 socials in settings, blog `slug`/`excerpt` fields, change-password card                                                            | see `screen-inventory.md`                                                               |

## Out of scope (v1)

Multi-admin, registration, comments, newsletter, `/bn` locale, payments, social import/AI (future).
