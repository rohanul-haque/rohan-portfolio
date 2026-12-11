import { Router } from "express";
import { contactSchema, postPublicQuery, postSlugParams, projectPublicQuery, projectSlugParams, videoPublicQuery } from "@rohan/shared";
import * as postController from "@/controllers/post.controller";
import * as homeController from "@/controllers/home.controller";
import * as messageController from "@/controllers/message.controller";
import { contactLimiter, viewLimiter } from "@/middleware/rateLimit";
import * as videoController from "@/controllers/video.controller";
import * as projectController from "@/controllers/project.controller";
import { validate } from "@/middleware/validate";
import * as settingsController from "@/controllers/settings.controller";

/** No auth. Published / visible data only. Other features add their routes here. */
export const publicRouter = Router();

publicRouter.get("/settings", settingsController.getPublic);
publicRouter.get("/home", homeController.getHome);
publicRouter.get("/about", homeController.getAbout);

publicRouter.get("/projects", validate({ query: projectPublicQuery }), projectController.listPublic);
// Must stay before "/projects/:slug".
publicRouter.get("/projects/slugs", projectController.slugs);
publicRouter.get("/projects/:slug", validate({ params: projectSlugParams }), projectController.getPublic);

publicRouter.get("/posts", validate({ query: postPublicQuery }), postController.listPublic);
// Must stay before "/posts/:slug".
publicRouter.get("/posts/slugs", postController.slugs);
publicRouter.get("/posts/:slug", validate({ params: postSlugParams }), postController.getPublic);
publicRouter.post("/posts/:slug/view", viewLimiter, validate({ params: postSlugParams }), postController.view);

publicRouter.get("/videos", validate({ query: videoPublicQuery }), videoController.listPublic);

publicRouter.post("/contact", contactLimiter, validate({ body: contactSchema }), messageController.submit);
