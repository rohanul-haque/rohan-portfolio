# Rohanul Haque Rohan — Portfolio + RHR Admin

A full-stack, fully dynamic, SEO-first personal portfolio for **Rohanul Haque Rohan (রোহানুল হক রোহান)**, a MERN stack developer from Dhaka, Bangladesh — plus a private dashboard, **RHR Admin**, that controls every piece of content on the site.

The interface is built in a **neobrutalist** style with [neobrutalism.dev](https://neobrutalism.dev) components: thick borders, hard shadows, flat colours, in light and dark.

> Main goal: searching **"Rohanul Haque Rohan"** (and its Bangla and spelling variants) shows this site first.

---

## Highlights

- **Everything is editable** from the dashboard — hero, about, skills, experience and education, projects, blog, videos, team, stats, tech marquee, contact details and site settings. Nothing on the public site is hard-coded.
- **Only published content is public.** Drafts and hidden sections never reach visitors; each home section can be switched on or off.
- **Blog written by hand** in a rich-text editor (Tiptap). The server sanitises the HTML before saving, and works out the read time and excerpt.
- **Videos from a link.** Paste a YouTube, Facebook, Instagram or LinkedIn link and the thumbnail, title, length and views are read from the page. Views refresh automatically every 6 hours.
- **Instant updates.** Every dashboard write revalidates the right Next.js cache tags, so changes appear on the site straight away.
- **SEO built in:** per-page metadata, JSON-LD, sitemap, robots, web manifest and a generated Open Graph image.
- **Secure by default:** bcrypt (cost 12) passwords, JWT in an httpOnly cookie, rate-limited login and contact form, Zod validation on every input (shared by client and server).
- **Contact form** that stores messages in the dashboard inbox and emails them to you (Nodemailer + Gmail SMTP).

## Tech stack

| Part | Technology |
|---|---|
| Frontend (`client/`) | Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4, neobrutalism.dev components, React Query, React Hook Form |
| Backend (`server/`) | Node.js 20+, Express 5, TypeScript, MongoDB with Mongoose |
| Validation | Zod, shared by both apps |
| Auth | bcrypt + JWT in an httpOnly cookie |
| Media | Cloudinary |
| Rich text | Tiptap, sanitised on the server |
| Email | Nodemailer with Gmail SMTP |
| Hosting | Vercel (client and server deploy independently) |

## Project structure

`client/` and `server/` are **two independent apps**, each with its own `package.json`, lockfile and `node_modules`. There is no workspace and no root `package.json`.

```
.
├─ client/                      Next.js site + dashboard
│  └─ src/
│     ├─ app/(site)/            public pages: home, about, projects, blog, videos, contact
│     ├─ app/dashboard/         RHR Admin screens
│     ├─ components/            ui/ (library) · site/ · sections/ · dashboard/
│     ├─ lib/                   API client, helpers
│     └─ shared/                Zod schemas + constants (copy 1 of 2)
├─ server/                      Express API
│  └─ src/
│     ├─ routes/ controllers/ services/ models/ middleware/
│     ├─ scripts/               seed (first admin + default content)
│     ├─ tests/                 Vitest, in-memory MongoDB
│     └─ shared/                Zod schemas + constants (copy 2 of 2)
├─ context/                     specs, standards and feature files (see below)
├─ AGENT.md · CLAUDE.md         instructions for AI coding agents
└─ README.md
```

> **Shared code lives in two copies** — `server/src/shared` and `client/src/shared` — so each app builds and deploys on its own. Both import it as `@/shared`. **When a schema or constant changes, change both copies.**

## Getting started

**Requirements:** Node.js 20+, a MongoDB database (local or Atlas), and a Cloudinary account.

```bash
# 1. Install each app
cd server && npm install
cd ../client && npm install

# 2. Configure environment variables (see the table below)
cp server/.env.example server/.env
cp client/.env.example client/.env.local

# 3. Create the first admin and default content
cd server && npm run seed

# 4. Run both apps (two terminals)
cd server && npm run dev      # API on the PORT set in server/.env
cd client && npm run dev      # site + dashboard on http://localhost:3000
```

| URL | What |
|---|---|
| http://localhost:3000 | Public site |
| http://localhost:3000/dashboard/login | RHR Admin |
| http://localhost:`PORT`/api/v1 | API |

`NEXT_PUBLIC_API_URL` in `client/.env.local` must point at the same port as `PORT` in `server/.env`.

## Environment variables

Real values go only in `server/.env` and `client/.env.local`, which are git-ignored. Never commit secrets.

**`server/.env`**

| Variable | Purpose |
|---|---|
| `NODE_ENV`, `PORT`, `CLIENT_URL` | Runtime mode, API port, allowed site origin (CORS) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET`, `JWT_EXPIRES_IN`, `COOKIE_DOMAIN` | Login session |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin, created by the seed script |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image and file uploads |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `MAIL_FROM_NAME`, `CONTACT_TO_EMAIL` | Contact-form email (use a Google App Password) |
| `IP_HASH_SALT` | Salt for hashing visitor IPs |
| `NEXT_REVALIDATE_URL`, `REVALIDATE_SECRET` | Tells the site to refresh its cache after dashboard writes |
| `CRON_SECRET` | Protects the scheduled video-stats refresh |

**`client/.env.local`**

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public site URL (canonical links, sitemap, Open Graph) |
| `NEXT_PUBLIC_API_URL` | API base URL, e.g. `http://localhost:<PORT>/api/v1` |
| `REVALIDATE_SECRET` | Must match the server's `REVALIDATE_SECRET` |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | Optional search-console verification |

## Scripts

```bash
# server/
npm run dev          # API with auto-reload
npm run start        # API without reload
npm run seed         # first admin + default content
npm run test         # Vitest (in-memory MongoDB)
npm run typecheck    # tsc --noEmit

# client/
npm run dev          # Next.js dev server
npm run build        # production build
npm run start        # serve the production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
```

Add a UI component (inside `client/`):

```bash
npx shadcn@latest add https://neobrutalism.dev/r/<component>.json
```

Run `typecheck` in both apps, `lint` in `client/` and the server tests before every commit.

## Dashboard (RHR Admin)

| Section | What you manage |
|---|---|
| Overview | Counts, content per month chart, recent messages, section visibility |
| Hero · About | Headline, portrait, intro, buttons, CV upload |
| Marquee · Stats · Skills | Scrolling tech strip, counters (manual or auto), skills by category with react-icons |
| Experience | Work and education timeline with start/end dates |
| Projects | Cards with stack, live and source links, up to 4 featured on the home page |
| Blog | Rich-text posts, tags, publish date, featured flag |
| Videos | Add by link, category, featured flag, reel/short, refresh views |
| Team | People shown on the site |
| Messages | Contact inbox and contact-page settings (location, map, availability) |
| Settings · Profile | Site identity, SEO, footer, social links, section switches, password |

## Deployment

Both apps are set up for Vercel as separate projects.

- **Server** (`server/`): `vercel.json` builds the API with `npm run build:vercel`, serves it from `/api`, and schedules the video-stats refresh every 6 hours.
- **Client** (`client/`): a standard Next.js project.
- Set the environment variables above on each project, make `CLIENT_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_REVALIDATE_URL` and the two `REVALIDATE_SECRET` values agree, then run the seed once against the production database.

## Documentation for contributors and AI agents

The `context/` folder holds the project specification and build plan:

| File | Purpose |
|---|---|
| `AGENT.md` | Entry point for AI agents: stack, non-negotiable rules, commands, definition of done |
| `context/project-overview.md` | Scope, pages, dashboard, decisions |
| `context/architecture.md` | System design, folders, data flow, API conventions, models |
| `context/code-standards.md` | Coding rules |
| `context/ui-context.md` | neobrutalism.dev setup, tokens, component map, design rules |
| `context/seo.md` | SEO plan |
| `context/screen-inventory.md` | Design screen → route map |
| `context/progress-tracker.md` | What is built so far |
| `context/features/` | One file per feature, with the build order in its `README.md` |
| `context/reference/` | Original design prompts and reference screens |

To work with Claude Code, give it one feature file per session:

```
Read AGENT.md. Implement context/features/backend/BE-14-projects.md exactly.
```

## Author

**Rohanul Haque Rohan** — MERN stack developer, Dhaka, Bangladesh.
