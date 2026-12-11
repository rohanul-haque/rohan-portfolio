import { Router } from "express";
import { aboutUpdateSchema, type AboutUpdateInput } from "@rohan/shared";
import { validate } from "@/middleware/validate";
import { getAbout, updateAbout } from "@/services/about.service";
import { ok } from "@/utils/response";

export const aboutRouter = Router();

aboutRouter.get("/", async (_req, res) => {
  ok(res, await getAbout());
});

aboutRouter.put("/", validate({ body: aboutUpdateSchema }), async (_req, res) => {
  ok(res, await updateAbout(res.locals.body as AboutUpdateInput));
});
