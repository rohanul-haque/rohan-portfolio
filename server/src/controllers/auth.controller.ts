import { env } from "@/config/env";
import * as authService from "@/services/auth.service";
import { ApiError } from "@/utils/apiError";
import { noContent, ok } from "@/utils/response";
import type { ChangePasswordInput, LoginInput } from "@rohan/shared";
import type { CookieOptions, RequestHandler } from "express";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const cookieBase: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  domain: env.COOKIE_DOMAIN || undefined,
  path: "/",
};

export const login: RequestHandler = async (_req, res) => {
  const { admin, token } = await authService.login(
    res.locals.body as LoginInput,
  );
  res.cookie("token", token, { ...cookieBase, maxAge: SEVEN_DAYS_MS });
  ok(res, { admin });
};

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie("token", cookieBase);
  noContent(res);
};

export const me: RequestHandler = (req, res) => {
  if (!req.admin) throw new ApiError(401, "UNAUTHORIZED", "Not authenticated");
  ok(res, { admin: req.admin });
};

export const changePassword: RequestHandler = async (req, res) => {
  if (!req.admin) throw new ApiError(401, "UNAUTHORIZED", "Not authenticated");
  const { admin, token } = await authService.changePassword(
    req.admin.id,
    res.locals.body as ChangePasswordInput,
  );
  // Old tokens are now invalid; keep this session alive with a fresh one.
  res.cookie("token", token, { ...cookieBase, maxAge: SEVEN_DAYS_MS });
  ok(res, { admin });
};
