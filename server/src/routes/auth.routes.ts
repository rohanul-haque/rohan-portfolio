import * as controller from "@/controllers/auth.controller";
import { requireAuth } from "@/middleware/auth";
import { loginLimiter } from "@/middleware/rateLimit";
import { validate } from "@/middleware/validate";
import { changePasswordSchema, loginSchema } from "@rohan/shared";
import { Router } from "express";

export const authRouter = Router();

authRouter.post(
  "/login",
  loginLimiter,
  validate({ body: loginSchema }),
  controller.login,
);
authRouter.post("/logout", controller.logout);
authRouter.get("/me", requireAuth, controller.me);
authRouter.patch(
  "/password",
  requireAuth,
  validate({ body: changePasswordSchema }),
  controller.changePassword,
);
