# FS-13 — PostCard + Latest Writings section

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-06
**Reference:** `reference/stitch/home.html` #blog · `blog.html` (cards)

## Goal
Reusable `PostCard` (+ skeleton, + `FeaturedPostCard`) and the Home "Latest Writings" section.

## Files
- `client/src/components/blog/post-card.tsx`
- `client/src/components/blog/featured-post-card.tsx`
- `client/src/components/blog/post-card-skeleton.tsx`
- `client/src/components/blog/source-badge.tsx`
- `client/src/components/sections/blog-preview.tsx`

## Spec
`SourceBadge`: LinkedIn / Facebook / Original with distinct token colours.
`PostCard`: cover `Image Card` or **letter tile** (first character of title, huge, coloured block) · `SourceBadge` · 👁 `formatCompact(views)` · `formatDate(publishedAt)` · title (font-bangla if Bangla) · excerpt clamp-2 · "Read more →".
`FeaturedPostCard`: wide card (image left, text right), "Featured ✱" sticker, meta incl. reading time, "Read article →".
Home section: "BLOG ✱" / "Latest Writings", 4 cards, `Button` "Read all posts".

## Tasks
- [ ] **1.** Build SourceBadge.
- [ ] **2.** Build PostCard + skeleton.
- [ ] **3.** Build FeaturedPostCard.
- [ ] **4.** Build BlogPreview section.
- [ ] **5.** Check against the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- Bangla title "Next.js ও MongoDB দিয়ে…" renders in Hind Siliguri; no-cover post shows the letter tile.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
