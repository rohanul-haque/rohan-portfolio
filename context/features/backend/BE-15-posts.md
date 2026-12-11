# BE-15 — Blog posts (manual, Tiptap HTML)

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-07
**Reference:** `reference/stitch/admin-blog.html` + `admin-blog-modal.html` · `blog.html` · `blog-detail.html`

## Goal
Blog posts written in the dashboard rich-text editor, sanitised and enriched on save, with a public list (featured split, source filter, search), detail with related posts, and a view counter.

## Files
- `shared/src/schemas/post.ts`
- `server/src/models/Post.ts`
- `server/src/services/post.service.ts`
- `server/src/controllers/post.controller.ts`
- `server/src/routes/admin/posts.routes.ts`
- `server/src/routes/public.routes.ts`

## Spec
```ts
Post { title (5–140), slug (unique), excerpt (≤220), contentHtml (sanitised), contentText (select:false),
       coverImage?: MediaRef, source: "original"|"linkedin"|"facebook", originalUrl?: string,
       tags: string[] (≤8), language: "en"|"bn"|"mixed", readingTime: number,
       share: { facebook: boolean, instagram: boolean, linkedin: boolean },
       featured: boolean /* "Pin" */, status: "draft"|"published", publishedAt?: Date, views: number,
       seo?: SeoFields }
```
On save (service): sanitise HTML (`sanitizeRichHtml`) → `contentText` (strip tags) → `readingTime` (override allowed) → `language` (bn if >30% Bangla letters, mixed if 5–30%) → default `excerpt` = first 180 chars → `uniqueSlug` → `publishedAt = input ?? now` when published.
Public = `status:"published" && publishedAt <= now`.
| Method | Path | Notes |
|---|---|---|
| GET | `/public/posts` | `?page&limit&q&source&tag`; on page 1 with no filters also returns `featured` (latest featured) and excludes it from items; tag `posts` |
| GET | `/public/posts/:slug` | full + `related` (3, same source → fill latest); tag `post:<slug>` |
| GET | `/public/posts/slugs` | sitemap |
| POST | `/public/posts/:slug/view` | `$inc views`; dedupe by cookie `rv_<id>` (24h) + 60/min/IP limit; 204; no revalidate |
| GET | `/admin/posts` | `?status=all|published|draft|featured&q` + counts |
| POST/GET/PUT/DELETE | `/admin/posts`, `/admin/posts/:id` | revalidate `posts`, `post:<slug>`, `home` |

## Tasks
- [x] **1.** Schemas in shared.
- [x] **2.** Model + indexes (`slug` unique, `{status,publishedAt:-1}`, `{status,source,publishedAt:-1}`, text).
- [x] **3.** Save pipeline (sanitise, text, reading time, language, excerpt, slug, publishedAt) with unit tests.
- [x] **4.** Admin CRUD + counts + media cleanup + revalidate.
- [x] **5.** Public list/detail/related/slugs.
- [x] **6.** View counter endpoint with dedupe.
- [x] **7.** Tests: `<script>` stripped; future-dated post hidden; featured split on page 1.

## Acceptance
- A Bangla post gets `language: "bn"` and an editable fallback slug.
- Public endpoints never return drafts or `contentText`.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
