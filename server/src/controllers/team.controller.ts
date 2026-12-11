import * as team from "@/services/team.service";
import { created, noContent, ok } from "@/utils/response";
import type { TeamMemberInput } from "@rohan/shared";
import type { RequestHandler } from "express";

const idOf = (res: Parameters<RequestHandler>[1]) =>
  (res.locals.params as { id: string }).id;

export const list: RequestHandler = async (_req, res) => {
  ok(res, await team.listAdmin());
};

export const create: RequestHandler = async (_req, res) => {
  created(res, await team.createMember(res.locals.body as TeamMemberInput));
};

export const update: RequestHandler = async (_req, res) => {
  ok(
    res,
    await team.updateMember(idOf(res), res.locals.body as TeamMemberInput),
  );
};

export const remove: RequestHandler = async (_req, res) => {
  await team.deleteMember(idOf(res));
  noContent(res);
};

export const reorder: RequestHandler = async (_req, res) => {
  ok(
    res,
    await team.reorderMembers((res.locals.body as { ids: string[] }).ids),
  );
};
