import { requireAuth } from "@/middleware/auth";
import { countersRouter } from "@/routes/admin/counters.routes";
import { heroRouter } from "@/routes/admin/hero.routes";
import { mediaRouter } from "@/routes/admin/media.routes";
import { settingsRouter } from "@/routes/admin/settings.routes";
import { Router } from "express";

/** Every admin feature mounts its router on this one; auth is applied once here. */
export const adminRouter = Router();

adminRouter.use(requireAuth);

adminRouter.use("/media", mediaRouter);
adminRouter.use("/settings", settingsRouter);
adminRouter.use("/hero", heroRouter);
adminRouter.use("/counters", countersRouter);
