import { validate } from "@/middleware/validate";
import { getHero, updateHero } from "@/services/hero.service";
import { ok } from "@/utils/response";
import { heroUpdateSchema, type HeroUpdateInput } from "@rohan/shared";
import { Router } from "express";

export const heroRouter = Router();

heroRouter.get("/", async (_req, res) => {
  ok(res, await getHero());
});

heroRouter.put("/", validate({ body: heroUpdateSchema }), async (_req, res) => {
  ok(res, await updateHero(res.locals.body as HeroUpdateInput));
});
