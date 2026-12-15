# FS-25 — SEO files: sitemap, robots, manifest, OG images

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-19, FS-21
**Reference:** `seo.md` §4 · `reference/original-client-README.md` §7.4

## Goal

Crawl and share files generated from live data.

## Files

- `client/src/app/sitemap.ts`
- `client/src/app/robots.ts`
- `client/src/app/manifest.ts`
- `client/src/app/opengraph-image.tsx`
- `client/src/app/icon.png`
- `client/src/app/apple-icon.png`

## Spec

- `sitemap.ts`: static routes (priority 1 for `/`, 0.8 others) + project and post slugs with `lastModified = updatedAt`.
- `robots.ts`: allow `/`, disallow `/dashboard`, `/api`; sitemap URL.
- `manifest.ts`: name "Rohanul Haque Rohan", short_name "Rohan", theme `#88AAEE`, background `#DFE5F2`.
- `opengraph-image.tsx` (`next/og` ImageResponse 1200×630): main-blue background, dotted pattern, white bordered card with hard shadow, "ROHANUL HAQUE ROHAN", "MERN Stack Developer", Bangla name, rotated yellow "Portfolio ✱" sticker, domain. (Per-post OG image = phase 2.)

## Tasks

- [x] **1.** sitemap.ts
- [x] **2.** robots.ts
- [x] **3.** manifest.ts + icons (RHR mark).
- [x] **4.** opengraph-image.tsx.

## Acceptance

- `/sitemap.xml` lists every published post/project; `/robots.txt` disallows `/dashboard`.

## When done

Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
