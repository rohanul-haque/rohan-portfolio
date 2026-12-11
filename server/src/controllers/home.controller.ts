import type { RequestHandler } from "express";
import * as home from "@/services/home.service";
import { ok } from "@/utils/response";

export const getHome: RequestHandler = async (_req, res) => {
  ok(res, await home.getHome());
};

export const getAbout: RequestHandler = async (_req, res) => {
  ok(res, await home.getAboutPage());
};
