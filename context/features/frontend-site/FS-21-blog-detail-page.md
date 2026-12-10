# FS-21 — Blog article page

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-13, DS-02
**Reference:** `reference/stitch/blog-detail.html` · design prompt 05B

## Goal
`/blog/[slug]`: back link, title, author row (avatar, name, reading time, date, views), share buttons, cover, sanitised rich-text body in `.prose-brutal`, "Originally posted on …" card when `originalUrl`, tags, related posts, view tracking.

## Files
- `client/src/app/(site)/blog/[slug]/page.tsx`
- `client/src/components/blog/share-buttons.tsx`
- `client/src/components/blog/view-tracker.tsx`
- `client/src/components/blog/rich-content.tsx`

## Spec
- `RichContent`: `<article className="prose-brutal" lang={post.language === "bn" ? "bn" : undefined} dangerouslySetInnerHTML={{ __html: post.contentHtml }} />` — HTML is already sanitised by the server (BE-15). Max width 720px.
- `ShareButtons` (client): Facebook `https://www.facebook.com/sharer/sharer.php?u=`, LinkedIn `https://www.linkedin.com/sharing/share-offsite/?url=`, Instagram → `navigator.share()` or copy link + toast. Only those enabled in `post.share`.
- `ViewTracker` (client): `POST /public/posts/:slug/view` once on mount.
- `generateStaticParams`, `notFound()`, metadata (type article, publishedTime, modifiedTime, authors, OG image cover, canonical), JSON-LD `BlogPosting` (+ `isBasedOn` originalUrl) + `BreadcrumbList`.

## Tasks
- [ ] **1.** Page + static params + metadata + JSON-LD.
- [ ] **2.** RichContent.
- [ ] **3.** ShareButtons.
- [ ] **4.** ViewTracker.
- [ ] **5.** Original-post card, tags, related posts.
- [ ] **6.** Visual QA vs the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- Article HTML visible in view-source; views increase once per visitor per day.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
