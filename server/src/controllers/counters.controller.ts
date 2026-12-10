import type { RequestHandler } from "express";
import type { CounterInput } from "@rohan/shared";
import * as counters from "@/services/counter.service";
import { created, noContent, ok } from "@/utils/response";

const idOf = (res: Parameters<RequestHandler>[1]) => (res.locals.params as { id: string }).id;

export const list: RequestHandler = async (_req, res) => {
  ok(res, await counters.listAdmin());
};

export const create: RequestHandler = async (_req, res) => {
  created(res, await counters.createCounter(res.locals.body as CounterInput));
};

export const update: RequestHandler = async (_req, res) => {
  ok(res, await counters.updateCounter(idOf(res), res.locals.body as CounterInput));
};

export const remove: RequestHandler = async (_req, res) => {
  await counters.deleteCounter(idOf(res));
  noContent(res);
};

export const reorder: RequestHandler = async (_req, res) => {
  ok(res, await counters.reorderCounters((res.locals.body as { ids: string[] }).ids));
};
