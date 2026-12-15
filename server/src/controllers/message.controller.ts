import * as messages from "@/services/message.service";
import type {
  ContactInput,
  MessageAdminQuery,
  MessageReplyInput,
  MessageStatusInput,
} from "@/shared";
import { created, noContent, ok } from "@/utils/response";
import type { RequestHandler } from "express";

const idOf = (res: Parameters<RequestHandler>[1]) =>
  (res.locals.params as { id: string }).id;

// public
export const submit: RequestHandler = async (req, res) => {
  await messages.submitContact(res.locals.body as ContactInput, {
    ip: req.ip ?? "unknown",
    userAgent: req.get("user-agent"),
  });
  created(res, { received: true });
};

// admin
export const list: RequestHandler = async (_req, res) => {
  const { items, meta, counts } = await messages.listAdmin(
    res.locals.query as MessageAdminQuery,
  );
  res
    .status(200)
    .json({ success: true, data: items, meta: { ...meta, counts } });
};
export const unreadCount: RequestHandler = async (_req, res) => {
  ok(res, { count: await messages.unreadCount() });
};
export const get: RequestHandler = async (_req, res) => {
  ok(res, await messages.getAndMarkRead(idOf(res)));
};
export const setStatus: RequestHandler = async (_req, res) => {
  ok(
    res,
    await messages.setStatus(
      idOf(res),
      (res.locals.body as MessageStatusInput).status,
    ),
  );
};
export const reply: RequestHandler = async (_req, res) => {
  ok(
    res,
    await messages.reply(
      idOf(res),
      (res.locals.body as MessageReplyInput).body,
    ),
  );
};
export const markAllRead: RequestHandler = async (_req, res) => {
  ok(res, await messages.markAllRead());
};
export const remove: RequestHandler = async (_req, res) => {
  await messages.deleteMessage(idOf(res));
  noContent(res);
};
