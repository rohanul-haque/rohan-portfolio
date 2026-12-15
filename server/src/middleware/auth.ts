import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import type { HydratedDocument } from "mongoose";
import { z } from "zod";
import { env } from "@/config/env";
import { Admin, type AdminDoc } from "@/models/Admin";
import { ApiError } from "@/utils/apiError";

type AdminDocument = HydratedDocument<AdminDoc>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      admin?: AdminDocument;
    }
  }
}

const payloadSchema = z.object({ sub: z.string(), iat: z.number() });
const unauthorized = () => new ApiError(401, "UNAUTHORIZED", "Not authenticated");

function readToken(req: Parameters<RequestHandler>[0]): string | undefined {
  const cookie: unknown = req.cookies?.token;
  if (typeof cookie === "string" && cookie) return cookie;
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7);
  return undefined;
}

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const token = readToken(req);
  if (!token) throw unauthorized();

  let payload: z.infer<typeof payloadSchema>;
  try {
    payload = payloadSchema.parse(jwt.verify(token, env.JWT_SECRET));
  } catch {
    throw unauthorized();
  }

  const admin = await Admin.findById(payload.sub);
  if (!admin) throw unauthorized();
  if (admin.passwordChangedAt && payload.iat < Math.floor(admin.passwordChangedAt.getTime() / 1000)) {
    throw unauthorized();
  }
  req.admin = admin;
  next();
};

/** CSRF defence: state-changing requests from a browser must come from CLIENT_URL. */
export const originCheck: RequestHandler = (req, _res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (origin !== undefined && origin !== new URL(env.CLIENT_URL).origin) {
    throw new ApiError(403, "FORBIDDEN", "Origin not allowed");
  }
  next();
};
