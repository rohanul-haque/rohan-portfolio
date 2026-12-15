# Architecture

## 1. System

```
                    ┌──────────────────────── Vercel ────────────────────────┐
 Visitor / Googlebot│ Next.js 16 (client/)                                    │
 ──────────────────▶│  • (site)/*  Server Components + tagged fetch cache     │
                    │  • /dashboard/* Client Components, cookie auth, noindex │
                    │  • /api/revalidate → revalidateTag()                    │
                    │  • proxy.ts → guards /dashboard                         │
                    └──────────────┬─────────────────────────────▲───────────┘
                                   │ REST JSON                   │ revalidate webhook (secret)
                    ┌──────────────▼──── Render / Railway / VPS ─┴───────────┐
                    │ Express 5 API (server/)                                 │
                    │  /api/v1/public/*  /api/v1/auth/*  /api/v1/admin/*      │
                    │  services · validation · uploads (Cloudinary) · email   │
                    └──────┬─────────────────┬───────────────┬────────────────┘
                     MongoDB Atlas       Cloudinary        Gmail SMTP
```

## 2. Rendering & caching

| Area                  | Strategy                                                                                                                                                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public pages          | Server Components. `fetch(API, { next: { tags, revalidate: 3600 } })`. Filters/search/pagination = URL `searchParams`, plain `<Link>` / `<form method="get">`                                                               |
| Public client islands | Theme toggle, nav active state, mobile menu sheet, hero rotating roles, home project filter, video dialog player, contact form, share/copy button, view tracker, back-to-top                                                |
| Dashboard             | Client Components, TanStack Query, `credentials: "include"`                                                                                                                                                                 |
| Revalidation          | After every admin write the server calls `POST {NEXT_REVALIDATE_URL}` with `x-revalidate-secret` and `{ tags }`. Route calls `revalidateTag(tag, "max")` (Next 16 needs the profile arg — verify against installed version) |

Cache tags: `settings`, `home`, `hero`, `marquee`, `counters`, `about`, `skills`, `timeline`, `team`, `projects`, `project:<slug>`, `posts`, `post:<slug>`, `videos` (constants in `src/shared` of each app — BE-03).

## 3. Repository layout

```
rohan-portfolio/
├─ AGENT.md  CLAUDE.md  context/
├─ README.md  BUILD_COMMANDS.md   # no root package.json: client/ and server/ are installed, run and deployed separately
├─ client/                      # Next.js 16 — own copy of the shared code in src/shared
│  ├─ components.json           # shadcn config (neobrutalism registry)
│  ├─ scripts/add-neo-components.sh
│  └─ src/
│     ├─ app/
│     │  ├─ (site)/ layout.tsx page.tsx about/ projects/ projects/[slug]/ blog/ blog/[slug]/ videos/ contact/
│     │  ├─ dashboard/ login/ layout.tsx page.tsx hero-about/ experience/ projects/
│     │  │            team/ blog/ videos/ messages/ settings/
│     │  ├─ api/revalidate/route.ts
│     │  ├─ layout.tsx globals.css not-found.tsx error.tsx
│     │  └─ sitemap.ts robots.ts manifest.ts opengraph-image.tsx
│     ├─ components/
│     │  ├─ ui/                 # neobrutalism.dev (CLI only, never edit)
│     │  ├─ site/               # Navbar, MobileMenu, Footer, ThemeToggle, SectionHeading, PageHeader …
│     │  ├─ sections/           # Hero, Counter, About, Skills, Journey, ProjectsSection, Team, BlogPreview, VideoPreview, Contact
│     │  ├─ project/ blog/ video/ contact/  # cards, share, player dialog, rich content, forms
│     │  ├─ dashboard/          # AppSidebar, Topbar, shared pieces, one folder per screen, Tiptap editor
│     │  └─ seo/JsonLd.tsx
│     ├─ lib/ api.ts admin-api.ts seo.ts embed.ts query-client.ts utils.ts
│     └─ proxy.ts
└─ server/
   └─ src/
      ├─ shared/      constants.ts  schemas/<resource>.ts  utils/videoUrl.ts  index.ts   (a copy also lives in client/src/shared)
      ├─ server.ts  app.ts
      ├─ config/ env.ts db.ts cloudinary.ts logger.ts
      ├─ middleware/ auth.ts validate.ts rateLimit.ts upload.ts error.ts
      ├─ models/  (one file per model)
      ├─ routes/ public.routes.ts auth.routes.ts admin/<resource>.routes.ts
      ├─ controllers/  services/ (incl. revalidate.service.ts, mail.service.ts)
      ├─ utils/ apiError.ts response.ts slug.ts readingTime.ts sanitizeHtml.ts paginate.ts
      ├─ scripts/seed.ts
      └─ tests/ __fixtures__/
```

## 4. API conventions

- Base `/api/v1`. Groups: `/public/*` (no auth, published data only) · `/auth/*` · `/admin/*` (`requireAuth` on the whole router).
- Envelope: `{ "success": true, "data": {}, "meta": { "page", "limit", "total", "totalPages" } }` / `{ "success": false, "error": { "code", "message", "details" } }`.
- Codes: `VALIDATION_ERROR` 400 · `UNAUTHORIZED` 401 · `FORBIDDEN` 403 · `NOT_FOUND` 404 · `CONFLICT` 409 · `PAYLOAD_TOO_LARGE` 413 · `RATE_LIMITED` 429 · `UPSTREAM_ERROR` 502 · `INTERNAL` 500.
- Pagination query: `page` (1), `limit` (default 12, max 50), `q` (search).
- List resources (counters, skills, timeline, team, projects) support `PATCH /admin/<resource>/reorder { ids: [] }`.

## 5. Endpoint index (owner feature in brackets)

**Public**: `GET /public/settings` [BE-07] · `POST /public/analytics/pageview` [BE-21, phase 2] · `GET /public/home` [BE-18] · `GET /public/about` [BE-18] · `GET /public/projects` `/public/projects/:slug` `/public/projects/slugs` [BE-14] · `GET /public/posts` `/public/posts/:slug` `/public/posts/slugs` · `POST /public/posts/:slug/view` [BE-15] · `GET /public/videos` [BE-16] · `POST /public/contact` [BE-17]
**Auth** [BE-05]: `POST /auth/login` · `POST /auth/logout` · `GET /auth/me` · `PATCH /auth/password`
**Admin**: media [BE-06] · settings [BE-07] · hero [BE-08] · marquee · counters [BE-09] · about [BE-10] · skills [BE-11] · timeline [BE-12] · team [BE-13] · projects [BE-14] · posts [BE-15] · videos [BE-16] · messages [BE-17] · stats [BE-19, BE-21]

## 6. Data models (owner feature)

`Admin` [BE-04] · `Media` [BE-06] · `SiteSettings` singleton [BE-07] · `Hero` singleton [BE-08] · `Marquee` singleton · `Counter` [BE-09] · `About` singleton [BE-10] · `Skill` [BE-11] · `Timeline` [BE-12] · `TeamMember` [BE-13] · `Project` [BE-14] · `Post` [BE-15] · `Video` [BE-16] · `ContactMessage` [BE-17] · `PageViewDaily` [BE-21, phase 2].
Embedded: `MediaRef { url, publicId, width, height, format, alt }`, `SeoFields { title?, description?, ogImage?: MediaRef, noindex? }`.
All models `timestamps: true`; list models have `order` and `isVisible`.

## 7. Auth

Login → bcrypt compare → JWT (`sub`, 7d) in cookie `token` (`httpOnly; Secure; SameSite=Lax; domain=.<domain>; maxAge 7d`). `proxy.ts` redirects `/dashboard/*` to `/dashboard/login` when the cookie is missing; the API verifies the JWT on every `/admin` request. First admin only via `npm run seed -w server`. No registration route.

## 8. Environment variables

`client/.env.local`: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, `REVALIDATE_SECRET`, `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`.
`server/.env`: `NODE_ENV`, `PORT`, `CLIENT_URL`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `COOKIE_DOMAIN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `MAIL_FROM_NAME`, `CONTACT_TO_EMAIL`, `IP_HASH_SALT`, `NEXT_REVALIDATE_URL`, `REVALIDATE_SECRET`. Server validates them with Zod at boot (BE-01).
