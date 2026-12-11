# FS-14 — VideoCard + player dialog + Watch & Learn section

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-06, BE-16
**Reference:** `reference/stitch/home.html` #videos · `videos.html` · `reference/original-client-README.md` §3 (facade)

## Goal
Thumbnail cards that open a `Dialog` with the embedded player only after click (performance facade), and the Home section.

## Files
- `client/src/components/video/video-card.tsx`
- `client/src/components/video/video-player-dialog.tsx`
- `client/src/components/video/platform-badge.tsx`
- `client/src/components/sections/video-preview.tsx`

## Spec
`VideoCard`: 16:9 `Image Card` (thumbnail or thumbnailUrl) + `PlatformBadge` top-left + duration `Badge` bottom-right + centred square play icon `Button` + title + date. Clicking opens `VideoPlayerDialog` (client): iframe `src=embedUrl` (+ `autoplay=1` for YouTube) mounted only while open, `allow="autoplay; encrypted-media; picture-in-picture"`, `title` attribute, "Watch on <platform>" link. When `embedUrl` is missing → open `url` in new tab instead. Reels (9:16) use `aspect-[9/16]`.
Home section: "VIDEOS ✱" / "Watch & Learn", 4 cards.

## Tasks
- [x] **1.** Build PlatformBadge.
- [x] **2.** Build VideoCard (server) with a client trigger.
- [x] **3.** Build VideoPlayerDialog.
- [x] **4.** Build VideoPreview section.
- [x] **5.** Check against the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- No iframe in the initial HTML; iframe appears only after clicking play; Esc closes and stops playback.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
