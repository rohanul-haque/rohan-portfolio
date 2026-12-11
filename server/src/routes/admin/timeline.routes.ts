import { Router } from "express";
import { idParams, reorderSchema, timelineCreateSchema, timelineUpdateSchema } from "@rohan/shared";
import * as controller from "@/controllers/timeline.controller";
import { validate } from "@/middleware/validate";

export const timelineRouter = Router();

timelineRouter.get("/", controller.list);
timelineRouter.post("/", validate({ body: timelineCreateSchema }), controller.create);
timelineRouter.patch("/reorder", validate({ body: reorderSchema }), controller.reorder);
timelineRouter.put("/:id", validate({ params: idParams, body: timelineUpdateSchema }), controller.update);
timelineRouter.delete("/:id", validate({ params: idParams }), controller.remove);
