import { Router } from "express";
import { idParams, videoAdminQuery, videoCreateSchema, videoMetaSchema, videoUpdateSchema } from "@/shared";
import * as controller from "@/controllers/video.controller";
import { validate } from "@/middleware/validate";

export const videosRouter = Router();

videosRouter.get("/", validate({ query: videoAdminQuery }), controller.list);
videosRouter.post("/", validate({ body: videoCreateSchema }), controller.create);
videosRouter.post("/metadata", validate({ body: videoMetaSchema }), controller.metadata);
videosRouter.post("/refresh", controller.refresh);
videosRouter.put("/:id", validate({ params: idParams, body: videoUpdateSchema }), controller.update);
videosRouter.delete("/:id", validate({ params: idParams }), controller.remove);
