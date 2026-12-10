import { requireAuth } from "@/middleware/auth";
import { mediaRouter } from "@/routes/admin/media.routes";
import { settingsRouter } from "@/routes/admin/settings.routes";
import { Router } from "express";

/** Every admin feature mounts its router on this one; auth is applied once here. */
export const adminRouter = Router();

adminRouter.use(requireAuth);

adminRouter.use("/media", mediaRouter);
adminRouter.use("/settings", settingsRouter);
