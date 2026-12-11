import * as skills from "@/services/skill.service";
import { created, noContent, ok } from "@/utils/response";
import type { SkillInput } from "@rohan/shared";
import type { RequestHandler } from "express";

const idOf = (res: Parameters<RequestHandler>[1]) =>
  (res.locals.params as { id: string }).id;

export const list: RequestHandler = async (_req, res) => {
  ok(res, await skills.listAdmin());
};

export const create: RequestHandler = async (_req, res) => {
  created(res, await skills.createSkill(res.locals.body as SkillInput));
};

export const update: RequestHandler = async (_req, res) => {
  ok(res, await skills.updateSkill(idOf(res), res.locals.body as SkillInput));
};

export const remove: RequestHandler = async (_req, res) => {
  await skills.deleteSkill(idOf(res));
  noContent(res);
};

export const reorder: RequestHandler = async (_req, res) => {
  ok(
    res,
    await skills.reorderSkills((res.locals.body as { ids: string[] }).ids),
  );
};
