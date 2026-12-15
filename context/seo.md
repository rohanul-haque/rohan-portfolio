# SEO — Server-first, rank for "Rohanul Haque Rohan"

**Goal:** searching *Rohanul Haque Rohan*, *Md. Rohanul Haque Rohan*, *Rohanul Haque*, *রোহানুল হক রোহান*, or *Rohan MERN developer Dhaka* should show this site first, with a rich result (name, photo, job title, social profiles).

Honest note: the code below makes the site *perfectly understandable* to Google. Ranking first also needs Google to discover and trust it — that's the off-page checklist in §6. Expect days to a few weeks after launch + Search Console submission for a unique name.

## 1. Rendering rules (non-negotiable)
- Every public page is a **Server Component** returning full HTML with real content (no client-side fetching of content).
- Filters, search and pagination are URLs (`/blog?source=linkedin&page=2`), rendered on the server.
- `next/image` with descriptive `alt` (e.g. "Rohanul Haque Rohan — MERN Stack Developer, Dhaka").
- Core Web Vitals targets: LCP < 2.5 s, CLS < 0.1, INP < 200 ms. Hero portrait `priority`; fonts via `next/font`; minimal client JS.
- One `<h1>` per page. Home `<h1>` contains the full name **"Rohanul Haque Rohan"**.

## 2. Metadata (Next.js Metadata API)
Root `app/layout.tsx` `generateMetadata()` reads Site Settings:
```ts
{
  metadataBase: new URL(site.canonicalUrl),
  title: { default: 'Rohanul Haque Rohan — MERN Stack Developer in Dhaka', template: '%s | Rohanul Haque Rohan' },
  description: site.metaDescription,            // mention name + MERN + Dhaka, ≤160 chars
  applicationName: 'Rohanul Haque Rohan',
  authors: [{ name: 'Md. Rohanul Haque Rohan', url: site.canonicalUrl }],
  creator: 'Md. Rohanul Haque Rohan',
  keywords: ['Rohanul Haque Rohan', 'Md. Rohanul Haque Rohan', 'Rohanul Haque', 'রোহানুল হক রোহান', 'MERN Stack Developer', 'Next.js Developer Bangladesh', 'Dhaka'],
  alternates: { canonical: '/' },
  openGraph: { type: 'profile', firstName: 'Rohanul Haque', lastName: 'Rohan', username: 'rohanulhaque', siteName: 'Rohanul Haque Rohan', locale: 'en_US', alternateLocale: ['bn_BD'], images: [site.ogImage] },
  twitter: { card: 'summary_large_image', creator: '@<x-handle>' },
  robots: { index: true, follow: true, googleBot: { 'max-image-preview': 'large', 'max-snippet': -1 } },
  verification: { google: env.GOOGLE_SITE_VERIFICATION, other: { 'msvalidate.01': env.BING_SITE_VERIFICATION } },
}
```
Per page (`generateMetadata`):
| Route | title | canonical | OG |
|---|---|---|---|
| `/` | default title | `/` | profile + OG image |
| `/about` | "About" → "About \| Rohanul Haque Rohan" | `/about` | profile |
| `/projects` | "Projects" | `/projects` (keep `?page` only) | site OG |
| `/projects/[slug]` | project title | `/projects/<slug>` | cover |
| `/blog` | "Blog" | `/blog` | site OG |
| `/blog/[slug]` | post title | `/blog/<slug>` | type `article`, `publishedTime`, `authors`, cover |
| `/videos`, `/contact` | page names | self | site OG |
| `/dashboard/*` | — | — | `robots: { index: false, follow: false }` |
Description of each detail page = its summary/excerpt. Bangla posts: `<html lang>` stays `en`, article wrapper `lang="bn"`, OG `locale: 'bn_BD'`.

## 3. Structured data (JSON-LD, rendered server-side)
`components/seo/json-ld.tsx` → `<script type="application/ld+json">` with `JSON.stringify` (escape `<`).
- **Home + About: `Person` + `WebSite`** (most important for name search):
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person", "@id": "https://rohanulhaque.dev/#person",
      "name": "Rohanul Haque Rohan",
      "alternateName": ["Md. Rohanul Haque Rohan", "Rohanul Haque", "রোহানুল হক রোহান", "Rohan"],
      "url": "https://rohanulhaque.dev", "image": "<hero portrait url>",
      "jobTitle": "MERN Stack Developer",
      "worksFor": { "@type": "Organization", "name": "<current company from timeline>" },
      "alumniOf": { "@type": "CollegeOrUniversity", "name": "Dhaka International University" },
      "address": { "@type": "PostalAddress", "addressLocality": "Dhaka", "addressCountry": "BD" },
      "email": "mailto:<public email>",
      "knowsAbout": ["MERN", "Next.js", "React", "Node.js", "Express", "MongoDB", "TypeScript"],
      "sameAs": ["<github>", "<linkedin>", "<facebook>", "<instagram>", "<youtube>", "<x>"]
    },
    { "@type": "WebSite", "@id": "https://rohanulhaque.dev/#website", "url": "https://rohanulhaque.dev",
      "name": "Rohanul Haque Rohan", "publisher": { "@id": "https://rohanulhaque.dev/#person" }, "inLanguage": ["en", "bn"] }
  ]
}
```
All values come from the database (settings, hero, about, timeline) — never hard-coded. Use `settings.seo.alternateNames` for `alternateName`.
- About page: `ProfilePage` with `mainEntity: { "@id": ".../#person" }`.
- Blog article: `BlogPosting` (headline, image, datePublished, dateModified, author → `#person`, inLanguage, `isBasedOn` = original LinkedIn/Facebook URL when present).
- Project detail: `CreativeWork`/`SoftwareSourceCode` (name, description, url, codeRepository, author → `#person`).
- Videos page: `ItemList` of `VideoObject` (name, thumbnailUrl, uploadDate, duration ISO-8601, embedUrl).
- Detail pages: `BreadcrumbList`.

## 4. Crawl files
- `app/sitemap.ts`: `/`, `/about`, `/projects`, `/blog`, `/videos`, `/contact` + every published project and post (`lastModified = updatedAt`) from `GET /public/projects/slugs` and `GET /public/posts/slugs`. Image entries for project covers.
- `app/robots.ts`: allow `/`, disallow `/dashboard`, `/api`; `sitemap: <canonical>/sitemap.xml`.
- `app/manifest.ts`, `icon.png`, `apple-icon.png` (RHR mark).
- Dynamic OG images: `app/opengraph-image.tsx` (name + title on a neo-brutal card, 1200×630) and per post/project `opengraph-image.tsx` using its title (when no cover).
- 404 returns real status 404; drafts return 404; old slugs → 301 (optional `redirects` collection later).

## 5. On-page content checklist
- Home hero H1 "Rohanul Haque Rohan", greeting "Hello, I'm", Bangla name visible near the hero (`lang="bn"`).
- About page first paragraph includes the full name, role, city.
- Footer: "© 2026 Rohanul Haque Rohan" + links to all social profiles (`rel="me"` on social links).
- Internal links: Home → About, Projects, Blog; every post links back to About via author row.
- Image file names/alt text include the name for portraits.

## 6. Off-page checklist (Rohan does these, not code)
1. Buy a domain with the name (e.g. `rohanulhaque.dev` / `rohanulhaquerohan.com`).
2. Google Search Console: verify domain, submit `sitemap.xml`, request indexing for `/` and `/about`.
3. Bing Webmaster Tools: import from Search Console.
4. Put the site URL on every profile using the **exact same name** "Rohanul Haque Rohan": LinkedIn, GitHub (bio + website), Facebook, Instagram, YouTube, X, dev.to/Medium.
5. Post each blog article on LinkedIn/Facebook with a link back (canonical stays on the site).
6. Use the same profile photo everywhere (helps the knowledge panel).
7. Re-check Rich Results Test for the `Person` schema after launch.

## 7. Where this is implemented
FS-02 (base metadata + Person/WebSite JSON-LD) · FS-17, FS-19, FS-21, FS-22 (page metadata + page JSON-LD) · FS-25 (sitemap, robots, manifest, OG image) · FS-26 (performance + a11y) · BE-07 (SEO fields editable in Settings) · OPS-02 (off-page checklist).
