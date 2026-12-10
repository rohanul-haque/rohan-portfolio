import type { RequestHandler } from "express";
import { fileTypeFromBuffer } from "file-type";
import multer from "multer";
import { UPLOAD_FOLDERS } from "@rohan/shared";
import { z } from "zod";
import { ApiError } from "@/utils/apiError";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PDF_BYTES = 10 * 1024 * 1024;
const IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export const uploadQuerySchema = z.object({ folder: z.enum(UPLOAD_FOLDERS) });
export const uploadBodySchema = z.object({ alt: z.string().trim().max(160).default("") });

export type UploadKind = "image" | "pdf";
export type CheckedUpload = { buffer: Buffer; originalName: string; kind: UploadKind; mime: string };

const parser = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_PDF_BYTES, files: 1 } }).single("file");

/** Size/type checks use the real bytes (magic numbers), never the filename or client mimetype. */
const checkFile: RequestHandler = async (req, res, next) => {
  const file = req.file;
  if (!file) throw new ApiError(400, "VALIDATION_ERROR", "A file is required in field 'file'");
  const { folder } = res.locals.query as z.infer<typeof uploadQuerySchema>;

  const detected = await fileTypeFromBuffer(file.buffer);
  const mime = detected?.mime;
  const isPdf = mime === "application/pdf";
  const isImage = mime !== undefined && IMAGE_MIMES.includes(mime);

  if (folder === "cv" ? !isPdf : !isImage) {
    throw new ApiError(400, "VALIDATION_ERROR", folder === "cv" ? "Only PDF files are allowed" : "Only JPEG, PNG, WebP or AVIF images are allowed");
  }
  if (file.size > (isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES)) {
    throw new ApiError(413, "PAYLOAD_TOO_LARGE", isPdf ? "PDF must be 10 MB or smaller" : "Image must be 5 MB or smaller");
  }
  const checked: CheckedUpload = { buffer: file.buffer, originalName: file.originalname, kind: isPdf ? "pdf" : "image", mime: mime ?? "" };
  res.locals.upload = checked;
  next();
};

export const uploadSingle: RequestHandler[] = [
  (req, res, next) => {
    parser(req, res, (err: unknown) => (err ? next(err) : next()));
  },
  checkFile,
];
