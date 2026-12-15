import { track } from "@/utils/background";
import type { UploadApiResponse } from "cloudinary";
import type { MediaRef, UPLOAD_FOLDERS } from "@/shared";
import { cloudinary, isCloudinaryConfigured } from "@/config/cloudinary";
import { logger } from "@/config/logger";
import type { CheckedUpload } from "@/middleware/upload";
import { Media } from "@/models/Media";
import { ApiError } from "@/utils/apiError";

type Folder = (typeof UPLOAD_FOLDERS)[number];

function uploadToCloudinary(
  file: CheckedUpload,
  folder: Folder,
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `portfolio/${folder}`,
        resource_type: file.kind === "pdf" ? "raw" : "image",
      },
      (err, result) =>
        err || !result
          ? reject(err ?? new Error("Empty Cloudinary response"))
          : resolve(result),
    );
    stream.end(file.buffer);
  });
}

export async function uploadMedia(
  file: CheckedUpload,
  folder: Folder,
  alt: string,
): Promise<MediaRef> {
  if (!isCloudinaryConfigured)
    throw new ApiError(
      502,
      "UPSTREAM_ERROR",
      "Media storage is not configured",
    );
  let result: UploadApiResponse;
  try {
    result = await uploadToCloudinary(file, folder);
  } catch (err) {
    logger.error(
      { message: err instanceof Error ? err.message : String(err) },
      "Cloudinary upload failed",
    );
    throw new ApiError(502, "UPSTREAM_ERROR", "Could not upload the file");
  }
  const format = result.format ?? (file.kind === "pdf" ? "pdf" : undefined);
  const doc = await Media.create({
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format,
    bytes: result.bytes,
    folder,
    originalName: file.originalName,
    alt,
  });
  return {
    url: doc.url,
    publicId: doc.publicId,
    width: result.width,
    height: result.height,
    format,
    alt,
  };
}

/**
 * Best-effort: copies an image that lives elsewhere (a video's preview picture) into our own storage, because
 * those links expire or block hot-linking. Returns `null` when storage is not configured or the copy fails.
 */
export async function uploadRemoteImage(url: string, folder: Folder, alt = ""): Promise<MediaRef | null> {
  if (!isCloudinaryConfigured) return null;
  try {
    const result = await cloudinary.uploader.upload(url, { folder: `portfolio/${folder}`, resource_type: "image" });
    await Media.create({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
      folder,
      originalName: "video-thumbnail",
      alt,
    });
    return { url: result.secure_url, publicId: result.public_id, width: result.width, height: result.height, format: result.format, alt };
  } catch (err) {
    logger.warn({ message: err instanceof Error ? err.message : String(err) }, "uploadRemoteImage failed");
    return null;
  }
}

/** Best-effort: removes the file from Cloudinary and the DB. Never throws; callers use `void destroyMedia(id)`. */
export function destroyMedia(publicId: string): Promise<boolean> {
  return track(removeMedia(publicId));
}

async function removeMedia(publicId: string): Promise<boolean> {
  try {
    const doc = await Media.findOne({ publicId }).select("folder");
    const resourceType = doc?.folder === "cv" ? "raw" : "image";
    if (isCloudinaryConfigured)
      await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
      });
    await Media.deleteOne({ publicId });
    return doc !== null;
  } catch (err) {
    logger.warn(
      { message: err instanceof Error ? err.message : String(err), publicId },
      "destroyMedia failed",
    );
    return false;
  }
}
