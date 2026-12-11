import { createHash } from "node:crypto";
import {
  BUDGET_LABELS,
  MESSAGE_STATUS,
  SUBJECT_LABELS,
  type ContactInput,
  type MessageAdminQuery,
} from "@rohan/shared";
import type { QueryFilter } from "mongoose";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { ContactMessage, type ContactMessageDoc } from "@/models/ContactMessage";
import { escapeHtml, oneLine, sendMail } from "@/services/mail.service";
import { ApiError } from "@/utils/apiError";
import { paginate } from "@/utils/paginate";

const notFound = () => new ApiError(404, "NOT_FOUND", "Message not found");
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hashIp = (ip: string) => createHash("sha256").update(`${ip}${env.IP_HASH_SALT}`).digest("hex");

// ---------- public ----------

export async function submitContact(input: ContactInput, ctx: { ip: string; userAgent?: string }) {
  // Honeypot: look successful, store nothing, notify nobody.
  if (input.website) return;

  const doc = await ContactMessage.create({
    name: input.name,
    email: input.email,
    subject: input.subject,
    budget: input.budget,
    message: input.message,
    meta: { ipHash: hashIp(ctx.ip), userAgent: ctx.userAgent?.slice(0, 300), pageUrl: input.pageUrl },
  });
  void notifyAdmin(doc.toObject());
}

async function notifyAdmin(m: ContactMessageDoc) {
  const subject = SUBJECT_LABELS[m.subject];
  const budget = m.budget ? BUDGET_LABELS[m.budget] : "—";
  const text = `From: ${m.name} <${m.email}>\nSubject: ${subject}\nBudget: ${budget}\n\n${m.message}`;
  const html =
    `<p><strong>${escapeHtml(m.name)}</strong> &lt;${escapeHtml(m.email)}&gt;</p>` +
    `<p>Subject: ${escapeHtml(subject)} · Budget: ${escapeHtml(budget)}</p>` +
    `<p style="white-space:pre-wrap">${escapeHtml(m.message)}</p>`;
  try {
    await sendMail({
      to: env.CONTACT_TO_EMAIL,
      subject: `New message: ${subject} — ${oneLine(m.name)}`,
      html,
      text,
      replyTo: m.email,
    });
  } catch (err) {
    logger.error({ err }, "Failed to send the new-message notification");
  }
}

// ---------- admin ----------

export async function listAdmin(query: MessageAdminQuery) {
  const filter: QueryFilter<ContactMessageDoc> = {};
  if (query.status !== "all") filter.status = query.status;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ name: rx }, { email: rx }, { message: rx }];
  }
  const [page, counts] = await Promise.all([
    paginate(ContactMessage, filter, { page: query.page, limit: query.limit, sort: { createdAt: -1, _id: -1 }, select: "-__v -meta -replies" }),
    getCounts(),
  ]);
  return { ...page, counts };
}

async function getCounts() {
  const rows = await ContactMessage.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]);
  const counts: Record<string, number> = { all: 0, ...Object.fromEntries(MESSAGE_STATUS.map((s) => [s, 0])) };
  for (const r of rows) {
    counts[r._id] = r.n;
    counts.all! += r.n;
  }
  return counts;
}

export async function unreadCount() {
  return ContactMessage.countDocuments({ status: "unread" });
}

/** Opening a message marks it read. */
export async function getAndMarkRead(id: string) {
  await ContactMessage.updateOne({ _id: id, status: "unread" }, { $set: { status: "read", readAt: new Date() } });
  const doc = await ContactMessage.findById(id).select("-__v -meta.ipHash").lean();
  if (!doc) throw notFound();
  return doc;
}

export async function setStatus(id: string, status: (typeof MESSAGE_STATUS)[number]) {
  const doc = await ContactMessage.findById(id);
  if (!doc) throw notFound();
  doc.status = status;
  if (status !== "unread" && !doc.readAt) doc.readAt = new Date();
  await doc.save();
  return ContactMessage.findById(id).select("-__v -meta.ipHash").lean();
}

export async function reply(id: string, body: string) {
  const doc = await ContactMessage.findById(id).lean();
  if (!doc) throw notFound();

  const subject = `Re: ${SUBJECT_LABELS[doc.subject]}`;
  const quoted = doc.message.split("\n").map((l) => `> ${l}`).join("\n");
  try {
    await sendMail({
      to: doc.email,
      subject,
      replyTo: env.ADMIN_EMAIL,
      text: `${body}\n\n---\nOn your message:\n${quoted}`,
      html:
        `<p style="white-space:pre-wrap">${escapeHtml(body)}</p><hr>` +
        `<p style="color:#666">On your message:</p><blockquote style="white-space:pre-wrap">${escapeHtml(doc.message)}</blockquote>`,
    });
  } catch (err) {
    logger.error({ err }, "Failed to send a reply email");
    throw new ApiError(502, "UPSTREAM_ERROR", "The email could not be sent. Try again in a moment.");
  }

  await ContactMessage.updateOne(
    { _id: id },
    { $push: { replies: { body, sentAt: new Date() } }, $set: { status: "replied", readAt: doc.readAt ?? new Date() } },
  );
  return ContactMessage.findById(id).select("-__v -meta.ipHash").lean();
}

export async function markAllRead() {
  const res = await ContactMessage.updateMany({ status: "unread" }, { $set: { status: "read", readAt: new Date() } });
  return { modified: res.modifiedCount };
}

export async function deleteMessage(id: string) {
  const doc = await ContactMessage.findByIdAndDelete(id).lean();
  if (!doc) throw notFound();
}
