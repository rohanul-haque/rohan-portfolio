import { Router } from "express";
import { idParams, postAdminQuery, postCreateSchema, postUpdateSchema } from "@rohan/shared";
import * as controller from "@/controllers/post.controller";
import { validate } from "@/middleware/validate";

export const postsRouter = Router();

postsRouter.get("/", validate({ query: postAdminQuery }), controller.list);
postsRouter.post("/", validate({ body: postCreateSchema }), controller.create);
postsRouter.get("/:id", validate({ params: idParams }), controller.get);
postsRouter.put("/:id", validate({ params: idParams, body: postUpdateSchema }), controller.update);
postsRouter.delete("/:id", validate({ params: idParams }), controller.remove);
