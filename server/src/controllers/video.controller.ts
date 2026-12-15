import type { VideoAdminQuery, VideoCreateInput, VideoPublicQuery, VideoUpdateInput } from "@/shared";
import type { RequestHandler } from "express";
import { parseVideoUrl, type VideoMetaInput } from "@/shared";
import * as videos from "@/services/video.service";
import { fetchVideoMeta } from "@/services/videoMeta.service";
import { created, noContent, ok } from "@/utils/response";

const idOf = (res: Parameters<RequestHandler>[1]) => (res.locals.params as { id: string }).id;

export const list: RequestHandler = async (_req, res) => {
  const { items, meta, counts } = await videos.listAdmin(res.locals.query as VideoAdminQuery);
  res.status(200).json({ success: true, data: items, meta: { ...meta, counts } });
};
export const create: RequestHandler = async (_req, res) => {
  created(res, await videos.createVideo(res.locals.body as VideoCreateInput));
};
export const update: RequestHandler = async (_req, res) => {
  ok(res, await videos.updateVideo(idOf(res), res.locals.body as VideoUpdateInput));
};
export const remove: RequestHandler = async (_req, res) => {
  await videos.deleteVideo(idOf(res));
  noContent(res);
};
export const listPublic: RequestHandler = async (_req, res) => {
  const { items, meta } = await videos.listPublic(res.locals.query as VideoPublicQuery);
  ok(res, items, meta);
};

/** Lookup used while filling the form: what the link itself tells us (title, description, picture, length, views). */
export const metadata: RequestHandler = async (_req, res) => {
  const { url } = res.locals.body as VideoMetaInput;
  const parsed = parseVideoUrl(url);
  ok(res, { platform: parsed.platform, isReel: parsed.isReel ?? false, ...(await fetchVideoMeta(url)) });
};

export const refresh: RequestHandler = async (_req, res) => {
  ok(res, await videos.refreshStats());
};
