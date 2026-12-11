import type { PostAdminQuery, PostCreateInput, PostPublicQuery, PostUpdateInput } from "@rohan/shared";
import type { RequestHandler } from "express";
import * as posts from "@/services/post.service";
import { ApiError } from "@/utils/apiError";
import { created, noContent, ok } from "@/utils/response";

const idOf = (res: Parameters<RequestHandler>[1]) => (res.locals.params as { id: string }).id;
const DAY_MS = 24 * 60 * 60 * 1000;

// admin
export const list: RequestHandler = async (_req, res) => {
  const { items, meta, counts } = await posts.listAdmin(res.locals.query as PostAdminQuery);
  res.status(200).json({ success: true, data: items, meta: { ...meta, counts } });
};
export const get: RequestHandler = async (_req, res) => {
  ok(res, await posts.getAdmin(idOf(res)));
};
export const create: RequestHandler = async (_req, res) => {
  created(res, await posts.createPost(res.locals.body as PostCreateInput));
};
export const update: RequestHandler = async (_req, res) => {
  ok(res, await posts.updatePost(idOf(res), res.locals.body as PostUpdateInput));
};
export const remove: RequestHandler = async (_req, res) => {
  await posts.deletePost(idOf(res));
  noContent(res);
};

// public
export const listPublic: RequestHandler = async (_req, res) => {
  const { items, meta, featured } = await posts.listPublic(res.locals.query as PostPublicQuery);
  res.status(200).json({ success: true, data: { featured, items }, meta });
};
export const getPublic: RequestHandler = async (_req, res) => {
  ok(res, await posts.getPublicBySlug((res.locals.params as { slug: string }).slug));
};
export const slugs: RequestHandler = async (_req, res) => {
  ok(res, await posts.listSlugs());
};

/** Counts one view per visitor per post per 24h (cookie `rv_<slug>`). */
export const view: RequestHandler = async (req, res) => {
  const slug = (res.locals.params as { slug: string }).slug;
  const name = `rv_${slug}`;
  if (req.cookies?.[name]) return noContent(res);
  if (!(await posts.incrementViews(slug))) throw new ApiError(404, "NOT_FOUND", "Post not found");
  res.cookie(name, "1", { maxAge: DAY_MS, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
  noContent(res);
};
