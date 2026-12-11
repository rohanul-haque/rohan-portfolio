import { Router } from "express";
import {
  idParams,
  projectAdminQuery,
  projectCreateSchema,
  projectUpdateSchema,
  reorderSchema,
} from "@rohan/shared";
import * as controller from "@/controllers/project.controller";
import { validate } from "@/middleware/validate";

export const projectsRouter = Router();

projectsRouter.get("/", validate({ query: projectAdminQuery }), controller.list);
projectsRouter.post("/", validate({ body: projectCreateSchema }), controller.create);
projectsRouter.patch("/reorder", validate({ body: reorderSchema }), controller.reorder);
projectsRouter.get("/:id", validate({ params: idParams }), controller.get);
projectsRouter.put("/:id", validate({ params: idParams, body: projectUpdateSchema }), controller.update);
projectsRouter.delete("/:id", validate({ params: idParams }), controller.remove);
