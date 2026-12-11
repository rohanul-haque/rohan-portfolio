import type {
  ProjectAdminQuery,
  ProjectCreateInput,
  ProjectPublicQuery,
  ProjectUpdateInput,
} from "@rohan/shared";
import type { RequestHandler } from "express";
import * as projects from "@/services/project.service";
import { created, noContent, ok } from "@/utils/response";

const idOf = (res: Parameters<RequestHandler>[1]) => (res.locals.params as { id: string }).id;

// admin
export const list: RequestHandler = async (_req, res) => {
  const { items, meta, counts } = await projects.listAdmin(res.locals.query as ProjectAdminQuery);
  res.status(200).json({ success: true, data: items, meta: { ...meta, counts } });
};
export const get: RequestHandler = async (_req, res) => {
  ok(res, await projects.getAdmin(idOf(res)));
};
export const create: RequestHandler = async (_req, res) => {
  created(res, await projects.createProject(res.locals.body as ProjectCreateInput));
};
export const update: RequestHandler = async (_req, res) => {
  ok(res, await projects.updateProject(idOf(res), res.locals.body as ProjectUpdateInput));
};
export const remove: RequestHandler = async (_req, res) => {
  await projects.deleteProject(idOf(res));
  noContent(res);
};
export const reorder: RequestHandler = async (_req, res) => {
  ok(res, await projects.reorderProjects((res.locals.body as { ids: string[] }).ids));
};

// public
export const listPublic: RequestHandler = async (_req, res) => {
  const { items, meta } = await projects.listPublic(res.locals.query as ProjectPublicQuery);
  ok(res, items, meta);
};
export const getPublic: RequestHandler = async (_req, res) => {
  ok(res, await projects.getPublicBySlug((res.locals.params as { slug: string }).slug));
};
export const slugs: RequestHandler = async (_req, res) => {
  ok(res, await projects.listSlugs());
};
