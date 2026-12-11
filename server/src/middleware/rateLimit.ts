import { rateLimit } from "express-rate-limit";
import { ApiError } from "@/utils/apiError";

function limiter(windowMs: number, limit: number, skipSuccessfulRequests = false) {
  return rateLimit({
    windowMs,
    limit,
    skipSuccessfulRequests,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new ApiError(429, "RATE_LIMITED", "Too many requests, please try again later")),
  });
}

/** 5 failed attempts / 15 min per IP (successful logins don't count). */
export const loginLimiter = limiter(15 * 60 * 1000, 5, true);
/** 5 messages / hour per IP — used by BE-17. */
export const contactLimiter = limiter(60 * 60 * 1000, 5);
/** 60 view pings / minute per IP (blog view counter). */
export const viewLimiter = limiter(60 * 1000, 60);
