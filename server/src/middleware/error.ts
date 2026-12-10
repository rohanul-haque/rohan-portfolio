import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { ApiError } from "@/utils/apiError";
import type { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import { MulterError } from "multer";

export const notFound: RequestHandler = (req, _res, next) => {
  next(
    new ApiError(
      404,
      "NOT_FOUND",
      `Route not found: ${req.method} ${req.path}`,
    ),
  );
};

function isDuplicateKey(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: unknown }).code === 11000
  );
}

function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  if (err instanceof mongoose.Error.CastError)
    return new ApiError(404, "NOT_FOUND", "Resource not found");
  if (isDuplicateKey(err))
    return new ApiError(409, "CONFLICT", "Resource already exists");
  if (err instanceof MulterError && err.code === "LIMIT_FILE_SIZE") {
    return new ApiError(413, "PAYLOAD_TOO_LARGE", "File too large");
  }
  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status: unknown }).status === 400
  ) {
    return new ApiError(400, "VALIDATION_ERROR", "Malformed JSON body");
  }
  return new ApiError(500, "INTERNAL", "Something went wrong");
}

export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  _req,
  res,
  _next,
) => {
  const apiError = toApiError(err);
  if (apiError.status >= 500) logger.error(err);
  const error: Record<string, unknown> = {
    code: apiError.code,
    message: apiError.message,
  };
  if (apiError.details !== undefined) error.details = apiError.details;
  if (
    env.NODE_ENV !== "production" &&
    apiError.status >= 500 &&
    err instanceof Error
  )
    error.stack = err.stack;
  res.status(apiError.status).json({ success: false, error });
};
