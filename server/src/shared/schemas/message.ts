import { z } from "zod";
import {
  MESSAGE_BUDGETS,
  MESSAGE_STATUS,
  MESSAGE_SUBJECTS,
} from "../constants";
import { pagination } from "./common";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.email("Please enter a valid email").max(120),
  subject: z.enum(MESSAGE_SUBJECTS),
  budget: z.enum(MESSAGE_BUDGETS).optional(),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(1000),
  /** Page the form was sent from. Informational only. */
  pageUrl: z.string().trim().max(500).optional(),
  /** Honeypot: real visitors never fill this. A filled value is accepted (so bots see a 201) and discarded by the service. */
  website: z.string().max(200).optional(),
});

export const messageStatusSchema = z.object({ status: z.enum(MESSAGE_STATUS) });
export const messageReplySchema = z.object({
  body: z.string().trim().min(2, "Write a reply").max(5000),
});

export const MESSAGE_ADMIN_STATUSES = ["all", ...MESSAGE_STATUS] as const;
export const messageAdminQuery = pagination.extend({
  status: z.enum(MESSAGE_ADMIN_STATUSES).default("all"),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactFormInput = z.input<typeof contactSchema>;
export type MessageStatusInput = z.infer<typeof messageStatusSchema>;
export type MessageReplyInput = z.infer<typeof messageReplySchema>;
export type MessageAdminQuery = z.infer<typeof messageAdminQuery>;
