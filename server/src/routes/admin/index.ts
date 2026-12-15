import { requireAuth } from "@/middleware/auth";
import { aboutRouter } from "@/routes/admin/about.routes";
import { countersRouter } from "@/routes/admin/counters.routes";
import { heroRouter } from "@/routes/admin/hero.routes";
import { marqueeRouter } from "@/routes/admin/marquee.routes";
import { mediaRouter } from "@/routes/admin/media.routes";
import { projectsRouter } from "@/routes/admin/projects.routes";
import { postsRouter } from "@/routes/admin/posts.routes";
import { videosRouter } from "@/routes/admin/videos.routes";
import { messagesRouter } from "@/routes/admin/messages.routes";
import { teamRouter } from "@/routes/admin/team.routes";
import { timelineRouter } from "@/routes/admin/timeline.routes";
import { skillsRouter } from "@/routes/admin/skills.routes";
import { statsRouter } from "@/routes/admin/stats.routes";
import { settingsRouter } from "@/routes/admin/settings.routes";
import { Router } from "express";

/** Every admin feature mounts its router on this one; auth is applied once here. */
export const adminRouter = Router();

adminRouter.use(requireAuth);

adminRouter.use("/media", mediaRouter);
adminRouter.use("/settings", settingsRouter);
adminRouter.use("/hero", heroRouter);
adminRouter.use("/marquee", marqueeRouter);
adminRouter.use("/counters", countersRouter);
adminRouter.use("/about", aboutRouter);
adminRouter.use("/skills", skillsRouter);
adminRouter.use("/timeline", timelineRouter);
adminRouter.use("/team", teamRouter);
adminRouter.use("/projects", projectsRouter);
adminRouter.use("/posts", postsRouter);
adminRouter.use("/videos", videosRouter);
adminRouter.use("/messages", messagesRouter);
adminRouter.use("/stats", statsRouter);
