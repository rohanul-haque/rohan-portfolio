import type { RequestHandler } from "express";
import type { TimelineInput } from "@rohan/shared";
import * as timeline from "@/services/timeline.service";
import { created, noContent, ok } from "@/utils/response";

const idOf = (res: Parameters<RequestHandler>[1]) => (res.locals.params as { id: string }).id;

export const list: RequestHandler = async (_req, res) => {
  ok(res, await timeline.listAdmin());
};

export const create: RequestHandler = async (_req, res) => {
  created(res, await timeline.createEntry(res.locals.body as TimelineInput));
};

export const update: RequestHandler = async (_req, res) => {
  ok(res, await timeline.updateEntry(idOf(res), res.locals.body as TimelineInput));
};

export const remove: RequestHandler = async (_req, res) => {
  await timeline.deleteEntry(idOf(res));
  noContent(res);
};

export const reorder: RequestHandler = async (_req, res) => {
  ok(res, await timeline.reorderEntries((res.locals.body as { ids: string[] }).ids));
};
