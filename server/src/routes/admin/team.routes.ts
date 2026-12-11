import { Router } from "express";
import { idParams, reorderSchema, teamCreateSchema, teamUpdateSchema } from "@rohan/shared";
import * as controller from "@/controllers/team.controller";
import { validate } from "@/middleware/validate";

export const teamRouter = Router();

teamRouter.get("/", controller.list);
teamRouter.post("/", validate({ body: teamCreateSchema }), controller.create);
teamRouter.patch("/reorder", validate({ body: reorderSchema }), controller.reorder);
teamRouter.put("/:id", validate({ params: idParams, body: teamUpdateSchema }), controller.update);
teamRouter.delete("/:id", validate({ params: idParams }), controller.remove);
