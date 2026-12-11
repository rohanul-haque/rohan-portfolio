import { Router } from "express";
import { idParams, messageAdminQuery, messageReplySchema, messageStatusSchema } from "@rohan/shared";
import * as controller from "@/controllers/message.controller";
import { validate } from "@/middleware/validate";

export const messagesRouter = Router();

messagesRouter.get("/", validate({ query: messageAdminQuery }), controller.list);
// Fixed paths before "/:id".
messagesRouter.get("/unread-count", controller.unreadCount);
messagesRouter.post("/mark-all-read", controller.markAllRead);
messagesRouter.get("/:id", validate({ params: idParams }), controller.get);
messagesRouter.patch("/:id", validate({ params: idParams, body: messageStatusSchema }), controller.setStatus);
messagesRouter.post("/:id/reply", validate({ params: idParams, body: messageReplySchema }), controller.reply);
messagesRouter.delete("/:id", validate({ params: idParams }), controller.remove);
