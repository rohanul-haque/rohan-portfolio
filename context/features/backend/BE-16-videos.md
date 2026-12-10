# BE-16 — Videos (added by link)

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-07
**Reference:** `reference/stitch/admin-videos.html` + `admin-videos-modal.html` · `videos.html` · `reference/original-client-README.md` §3 (embed)

## Goal
Videos added by pasting a URL; platform, embed URL and (for YouTube) thumbnail are derived automatically.

## Files
- `shared/src/schemas/video.ts`
- `shared/src/utils/videoUrl.ts`
- `server/src/models/Video.ts`
- `server/src/services/video.service.ts`
- `server/src/routes/admin/videos.routes.ts`

## Spec
```ts
Video { title (3–120), description?, url, platform: VIDEO_PLATFORMS, embedUrl?: string, externalId?: string,
        thumbnail?: MediaRef, thumbnailUrl?: string /* auto, e.g. https://i.ytimg.com/vi/<id>/hqdefault.jpg */,
        duration?: string /* "14:22" */, category?: VIDEO_CATEGORIES, isReel: boolean,
        featured: boolean, featuredOrder?: number, status: "draft"|"published", publishedAt?: Date, views: number /* manual */ }
```
`shared/src/utils/videoUrl.ts` `parseVideoUrl(url) → { platform, externalId?, embedUrl? }` (shared so the dashboard can preview instantly):
- YouTube `watch?v=`, `youtu.be/`, `shorts/` → `https://www.youtube-nocookie.com/embed/<id>` (+ shorts ⇒ `isReel`)
- Facebook → `https://www.facebook.com/plugins/video.php?href=<enc>&show_text=false`
- Instagram `/p|reel/<code>` → `https://www.instagram.com/p/<code>/embed`
- LinkedIn `urn:li:(activity|ugcPost|share):\d+` → `https://www.linkedin.com/embed/feed/update/<urn>`
- Vimeo `/<id>` → `https://player.vimeo.com/video/<id>`
Endpoints: `GET /public/videos?page&limit&platform&category&featured` (tag `videos`), admin `GET/POST /admin/videos` (+counts), `PUT/DELETE /admin/videos/:id`. Duration regex `^(\d{1,2}:)?\d{1,2}:\d{2}$`.

## Tasks
- [ ] **1.** Write `parseVideoUrl` + unit tests for every URL shape.
- [ ] **2.** Schemas + model.
- [ ] **3.** Service: derive platform/embed/thumbnail on create/update; counts; revalidate `videos`,`home`.
- [ ] **4.** Routes (public + admin).
- [ ] **5.** Tests.

## Acceptance
- POST with `https://youtu.be/abc123def45` stores platform youtube, embedUrl nocookie, thumbnailUrl from i.ytimg.com.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
