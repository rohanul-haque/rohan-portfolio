import { marqueeUpdateSchema, type MarqueeUpdateInput } from "@/shared";
import { Router } from "express";
import { validate } from "@/middleware/validate";
import { getMarquee, updateMarquee } from "@/services/marquee.service";
import { ok } from "@/utils/response";

export const marqueeRouter = Router();

marqueeRouter.get("/", async (_req, res) => {
  ok(res, await getMarquee());
});

marqueeRouter.put("/", validate({ body: marqueeUpdateSchema }), async (_req, res) => {
  ok(res, await updateMarquee(res.locals.body as MarqueeUpdateInput));
});
