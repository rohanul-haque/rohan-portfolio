# BE-06 — Image/file upload to Cloudinary

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-05
**Reference:** `reference/original-server-README.md` §3.7 (Media), §5

## Goal
Admin can upload an image (or the CV PDF) and gets back a `MediaRef`; replaced/deleted media can be removed from Cloudinary.

## Files
- `server/src/config/cloudinary.ts`
- `server/src/middleware/upload.ts`
- `server/src/models/Media.ts`
- `server/src/services/media.service.ts`
- `server/src/routes/admin/media.routes.ts`

## Spec
- Multer memory storage; images ≤ 5 MB (`image/jpeg|png|webp|avif`), CV ≤ 10 MB (`application/pdf`, only when `folder=cv`). Check magic bytes with `file-type`.
- `POST /admin/media?folder=<UPLOAD_FOLDERS>` field `file` → `cloudinary.uploader.upload_stream({ folder: "portfolio/<folder>", resource_type: image|raw })` → save `Media { url, publicId (unique), width, height, format, bytes, folder, originalName, alt }` → `201 MediaRef`.
- `DELETE /admin/media/:publicId` (URL-encoded) → destroy + delete doc.
- `media.service.destroyMedia(publicId)` used by other services when an image is replaced or its owner deleted (fire-and-forget, logged).
- Helper `cloudinaryUrl(url, "f_auto,q_auto,w_800")` for transformations.

## Tasks
- [ ] **1.** Configure Cloudinary from env.
- [ ] **2.** Write upload middleware with size/type checks.
- [ ] **3.** Write Media model + service (upload, destroy).
- [ ] **4.** Write routes on the admin router.
- [ ] **5.** Tests with Cloudinary mocked: wrong type → 400, too large → 413, ok → 201.

## Acceptance
- A renamed `.exe` → `.png` is rejected.
- Uploading returns a usable https URL and `publicId`.

## Out of scope
A media-library screen (not in the Stitch design).

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
