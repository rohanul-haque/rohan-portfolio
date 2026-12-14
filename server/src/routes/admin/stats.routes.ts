import { contentPerMonthQuery } from "@rohan/shared";
import { Router } from "express";
import * as controller from "@/controllers/stats.controller";
import { validate } from "@/middleware/validate";

export const statsRouter = Router();

statsRouter.get("/summary", controller.summary);
statsRouter.get("/content-per-month", validate({ query: contentPerMonthQuery }), controller.contentPerMonth);
