import type { BUDGET_LABELS, MESSAGE_BUDGETS, MESSAGE_STATUS, MESSAGE_SUBJECTS } from "@rohan/shared";

export type MessageStatus = (typeof MESSAGE_STATUS)[number];
export type MessageSubject = (typeof MESSAGE_SUBJECTS)[number];
export type MessageBudget = keyof typeof BUDGET_LABELS & (typeof MESSAGE_BUDGETS)[number];

/** A message as returned by `GET /admin/messages` (no replies / meta). */
export type AdminMessage = {
  _id: string;
  name: string;
  email: string;
  subject: MessageSubject;
  budget?: MessageBudget;
  message: string;
  status: MessageStatus;
  createdAt: string;
  readAt?: string;
};

/** `GET /admin/messages/:id` — adds the sent replies. */
export type AdminMessageDetail = AdminMessage & { replies: { body: string; sentAt: string }[] };

export type AdminMessagesMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  counts: Record<"all" | MessageStatus, number>;
};
export type AdminMessagesPage = { items: AdminMessage[]; meta: AdminMessagesMeta };

export const MESSAGES_PAGE_SIZE = 50;
export const MESSAGES_KEY = ["messages"] as const;
export const MESSAGES_LIST_KEY = ["messages", "list"] as const;
export const MESSAGES_UNREAD_KEY = ["messages", "unread-count"] as const;
export const messageDetailKey = (id: string) => ["messages", "detail", id] as const;
