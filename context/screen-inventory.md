# Screen Inventory (Stitch exports → routes)

Every Stitch screen, its route, and the gaps found. Lightweight copies (images replaced by `/placeholder.png`) are in `stitch/` at the repo root; the "Resolution" column is already applied in the feature files.

## Public site screens

| Screen | File | Route | Key contents |
|---|---|---|---|
| Home (desktop, light) | `stitch/home.html` | `/` | Sticky navbar · Hero (greeting badge, name, intro, Download CV + Contact Me, portrait) · tech **marquee** · **stats** (3+ Years, 40+ Projects, 25+ Clients, 120+ Posts) · About (portrait, 2 paragraphs, Download CV, See Work) · **Skills** grouped Frontend / Backend / Database / Tools · Experience & Education timeline with "Key highlights" accordion · Featured Projects with filter tabs (All / Full Stack / Frontend / Backend) + 4 cards + "View all projects" · Core Team (4 cards, photo or initials fallback "FS", 3 social icons) · Latest Writings (4 blog cards with source badge LinkedIn/Facebook/Original, views, date; Bangla post uses Hind Siliguri; cards without cover show a big letter) · Watch & Learn (4 video cards with platform badge + play) · Contact block (email, phone, location, socials, form: Name, Email, Subject select, Message, success state) · Footer |
| Home (desktop, dark) | `stitch/home-dark.html` | `/` | Same as above in dark tokens — confirms dark mode on every component |
| Home (mobile) | `stitch/home-mobile.html` | `/` | Hamburger → `mobile-nav-drawer` with anchor links: Home, About, Skills, Journey, Projects, Team, Blog, Videos, Hire Me. Portrait above text. Footer copyright shorter |
| About | `stitch/about.html` | `/about` | Breadcrumb "Home / About", H1, About block, Journey timeline, CTA band "Have a project in mind?" |
| Projects list | `stitch/projects.html` | `/projects` | Count badge "42 projects", search, category tabs, sort select (Newest / Featured), 12 cards (Featured sticker on featured ones), pagination, **empty state** ("No projects match this filter" + Reset Filters), **skeleton state** |
| Project detail | `stitch/project-detail.html` | `/projects/[slug]` | Back link, "Case Study ✱", title, summary, Live Demo + Source Code, cover image card, The Problem, The Solution, Key Features list, Related Projects (same category, 3) |
| Blog list | `stitch/blog.html` | `/blog` | Search, source tabs (All / LinkedIn / Facebook / Original), one big Featured post, grid of 12, pagination, empty + skeleton states |
| Blog detail | `stitch/blog-detail.html` | `/blog/[slug]` | Back link, title, author avatar + name, read time, date, views, Share (Facebook, Instagram, LinkedIn), cover, rich text body (`prose-brutal`: h2, h3, lists, blockquote callout, inline + block code), Related Posts (3) |
| Videos | `stitch/videos.html` | `/videos` | "24 videos" badge, 12 cards: thumbnail, platform badge (YouTube/LinkedIn/Facebook), duration, play button, title, date, pagination |
| Contact | `stitch/contact.html` | `/contact` | Bangla tagline "চলুন কথা বলি", "Available for projects" sticker, info cards (Email, Phone/WhatsApp, Location + GMT+6, "Usually replies within 24 hours"), form: Name, Email (error state "Please enter a valid email"), Subject, **Budget (optional)**, Message with **0 / 1000** counter, success toast |
| 404 | `stitch/not-found.html` | any unknown | "Page not found ✱", 404, Go Home + Read the Blog |

## Admin screens (RHR Admin)

| Screen | File | Route | Key contents |
|---|---|---|---|
| Login | `stitch/admin-login.html` | `/admin/login` | RHR mark, Email, Password with show/hide, error "Invalid email or password", "Private area" footer. No signup, no forgot-password |
| Overview | `stitch/admin-overview.html` | `/admin` | Add Project + Write Blog Post shortcuts · 8 KPI cards (Total Projects, Blog Posts, Watch & Learn + views, Core Team, Unread Messages, Experience & Edu split, Monthly Views + MoM, Live Sections 8/8) · stacked bar chart "Content Published Per Month" (Posts/Videos/Projects, 6 months) · "Traffic by Portfolio Section" (Blog/Projects/Videos/About %, top referrer) · Recent Contact Messages table · Portfolio Sections Status chips |
| Hero & About | `stitch/admin-hero-about.html` | `/admin/hero-about` | Hero card (visibility toggle, greeting, full name, intro, 2 CTA label+link pairs, portrait upload) · About card (toggle, paragraph 1, paragraph 2, CV file/URL, See Work link, portrait upload) · **Live Mini-Preview** side panel |
| Experience & Education | `stitch/admin-experience.html` + `admin-experience-modal.html` | `/admin/experience` | Section toggle, Add Entry, two lists (Work, Education & Certifications) with Visible badge, Edit, Delete. Modal with type switch Work/Education; fields: Period, Location & type, Role/Degree, Company/Institution, Summary, Highlights (one per line) |
| Projects | `stitch/admin-projects.html` + `admin-projects-modal.html` | `/admin/projects` | Tabs All/Published/Featured/Draft with counts, search, table with drag handle, cover thumb, title, slug, category, stack chips, featured checkbox, status, Edit, open. Modal: title, category, featured, summary, role, duration, tech tags, live URL, source URL, cover + gallery, problem, solution, features |
| Core Team | `stitch/admin-team.html` + `admin-team-modal.html` | `/admin/team` | Cards with photo, name, role badge, order `#1`, short bio, social handles, Visible, Edit, Delete. Modal: photo (initials fallback), name, role, display order, active, Facebook, LinkedIn, GitHub URLs |
| Blog Posts | `stitch/admin-blog.html` + `admin-blog-modal.html` | `/admin/blog` | Tabs All/Published/Featured/Drafts, search, table (cover, title, slug, source badge, read time, views, pin, status, edit, open). Modal: title, source badge, read time, publish date, cover (1200×630), social share toggles, rich text toolbar + body |
| Watch & Learn | `stitch/admin-videos.html` + `admin-videos-modal.html` | `/admin/videos` | Tabs All/Published/Featured/Drafts, search, cards (thumb, platform+duration, status, title, playlist + views, Featured #n / Unlisted), modal: URL, title, custom thumbnail, duration, category, featured |
| Contact & Messages | `stitch/admin-messages.html` | `/admin/messages` | Section toggle, unread badge, Mark All Read, tabs All/Unread/Replied/Archived, search, inbox list, reading pane (from, date, budget, timeline, body), Quick Reply + Send Reply, Open Mail App, Mark Unread, Delete · **Public Contact Section Settings** card: email, location, response SLA, availability pill, booking URL |
| Site Settings & Footer | `stitch/admin-settings.html` | `/admin/settings` | Site title, navbar brand, canonical URL, meta description · footer bio, copyright, Available for Work switch · social links (GitHub, LinkedIn, YouTube, X) · Open Graph image 1200×630 · Reset Defaults, Save Settings |

Photos: two transparent-background portraits (`screen.png` files) → seed data for Hero portrait and About portrait.

## Gaps & inconsistencies found (and how the plan resolves them)

| # | Finding | Resolution in this plan |
|---|---|---|
| G1 | Skills, Stats counters and marquee on Home have **no admin screen** | Added as cards on Hero & About admin page |
| G2 | Team card in admin shows a bio line, but the modal has no bio field | Add `bio` (max 140) to the modal |
| G3 | Project categories differ: public tabs/modal use Full Stack / Frontend / Backend, admin table shows "SaaS", "Open Source" | One enum `full-stack | frontend | backend` (editable later in `packages/shared/constants.ts`) |
| G4 | Footer shows Facebook, LinkedIn, Instagram, GitHub, YouTube + email; Settings only edits GitHub, LinkedIn, YouTube, X | Settings stores all six: facebook, instagram, linkedin, github, youtube, x. Footer renders only filled ones |
| G5 | Public Contact shows Phone/WhatsApp but the admin contact settings have no phone field | Add `phone` + `timezoneLabel` to contact settings |
| G6 | Public contact form on Home has no Budget; Contact page has optional Budget | One schema, `budget` optional; Home form omits the field |
| G7 | Overview's message "Category" column (Freelance/Hiring/Consulting/Speaking) ≠ form Subject (Project/Job/Collaboration/Other) | Store `subject` enum; display label map in admin |
| G8 | Video admin says "YouTube / Vimeo" but public shows YouTube, LinkedIn, Facebook, Instagram badges | `platform` enum auto-detected from URL: youtube, vimeo, facebook, linkedin, instagram, other |
| G9 | Blog "Pin" column and "Featured (3)" tab | One `isFeatured` flag; the newest featured post is the big card on /blog |
| G10 | Overview needs monthly views and traffic per section; no analytics source exists | Self-hosted page-view counter, or swap for Umami/GA |
| G11 | "Open Import Center →" link on Overview has no screen | Hidden in v1 (social import is a future feature) |
| G12 | No forgot-password / change-password UI | Add "Change password" card to Site Settings + CLI reset script |
| G13 | Blog cards without cover show a big initial letter (ন, J, T…) | `cover` optional; card falls back to first letter of title in a colored tile |
| G14 | Blog modal has no slug/excerpt fields, but the list shows slug and cards show an excerpt | Auto-generate slug from title (editable), add `excerpt` field (max 200) |
| G15 | "Live Sections 8/8" and "Portfolio Sections Status" chips | Derived from `SiteSettings.sections` flags |
| G16 | Home has stat "120+ Blog Posts" etc. — manual or computed? | Manual values in Stats editor (keeps "+" marketing numbers) |
