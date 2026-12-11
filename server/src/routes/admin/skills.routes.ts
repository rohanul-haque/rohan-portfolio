import { Router } from "express";
import { idParams, reorderSchema, skillCreateSchema, skillUpdateSchema } from "@rohan/shared";
import * as controller from "@/controllers/skills.controller";
import { validate } from "@/middleware/validate";

export const skillsRouter = Router();

skillsRouter.get("/", controller.list);
skillsRouter.post("/", validate({ body: skillCreateSchema }), controller.create);
skillsRouter.patch("/reorder", validate({ body: reorderSchema }), controller.reorder);
skillsRouter.put("/:id", validate({ params: idParams, body: skillUpdateSchema }), controller.update);
skillsRouter.delete("/:id", validate({ params: idParams }), controller.remove);
