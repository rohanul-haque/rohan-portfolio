import type { MediaRef, UPLOAD_FOLDERS } from "@rohan/shared";
import { AdminApiError } from "@/lib/admin-api";
import { publicEnv } from "@/lib/env";

export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_IMAGE_MB = 5;
export const MAX_PDF_MB = 10;

/** Client-side pre-check (the server re-checks the real bytes). Returns an error message or null. */
export function validateUpload(file: File, kind: "image" | "pdf"): string | null {
  if (kind === "image") {
    if (!IMAGE_TYPES.includes(file.type)) return "Use a JPEG, PNG, WebP or AVIF image.";
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `Image must be ${MAX_IMAGE_MB} MB or smaller.`;
    return null;
  }
  if (file.type !== "application/pdf") return "Only PDF files are allowed.";
  if (file.size > MAX_PDF_MB * 1024 * 1024) return `PDF must be ${MAX_PDF_MB} MB or smaller.`;
  return null;
}

/** POST /admin/media with upload progress (fetch can't report it, so this uses XHR). */
export function uploadMedia(
  file: File,
  folder: UploadFolder,
  opts: { alt?: string; onProgress?: (percent: number) => void } = {},
): Promise<MediaRef> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);
    if (opts.alt) form.append("alt", opts.alt);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${publicEnv.NEXT_PUBLIC_API_URL}/admin/media?folder=${encodeURIComponent(folder)}`);
    xhr.withCredentials = true;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) opts.onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onerror = () => reject(new AdminApiError(0, "NETWORK_ERROR", "Could not reach the server. Check your connection."));
    xhr.onload = () => {
      let json: { success?: boolean; data?: MediaRef; error?: { code: string; message: string; details?: unknown } } | null = null;
      try {
        json = JSON.parse(xhr.responseText);
      } catch {
        json = null;
      }
      if (xhr.status >= 200 && xhr.status < 300 && json?.success && json.data) return resolve(json.data);
      reject(new AdminApiError(xhr.status, json?.error?.code ?? "INTERNAL", json?.error?.message ?? "Upload failed", json?.error?.details));
    };
    xhr.send(form);
  });
}
