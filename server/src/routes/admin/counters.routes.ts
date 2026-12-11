import * as controller from "@/controllers/counters.controller";
import { validate } from "@/middleware/validate";
import {
  counterCreateSchema,
  counterUpdateSchema,
  idParams,
  reorderSchema,
} from "@rohan/shared";
import { Router } from "express";

export const countersRouter = Router();

countersRouter.get("/", controller.list);
countersRouter.post(
  "/",
  validate({ body: counterCreateSchema }),
  controller.create,
);
countersRouter.patch(
  "/reorder",
  validate({ body: reorderSchema }),
  controller.reorder,
);
countersRouter.put(
  "/:id",
  validate({ params: idParams, body: counterUpdateSchema }),
  controller.update,
);
countersRouter.delete(
  "/:id",
  validate({ params: idParams }),
  controller.remove,
);
