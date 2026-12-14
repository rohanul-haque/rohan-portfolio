import type { ContentPerMonthQuery } from "@rohan/shared";
import type { RequestHandler } from "express";
import * as stats from "@/services/stats.service";
import { ok } from "@/utils/response";

export const summary: RequestHandler = async (_req, res) => {
  ok(res, await stats.summary());
};
export const contentPerMonth: RequestHandler = async (_req, res) => {
  ok(res, await stats.contentPerMonth(res.locals.query as ContentPerMonthQuery));
};
