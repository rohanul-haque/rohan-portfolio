import nodemailer, { type Transporter } from "nodemailer";
import { env } from "@/config/env";
import { logger } from "@/config/logger";

export type MailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

let transporter: Transporter | null = null;
const gmail = () =>
  (transporter ??= nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: env.GMAIL_USER, pass: env.GMAIL_APP_PASSWORD },
  }));

/** Header values must stay on one line. */
export const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * Sends through Gmail (Nodemailer, SMTP over SSL). Without Gmail credentials in development / test the mail is logged
 * to the console instead. Throws when Gmail fails (or when it is not configured in production) so callers can decide.
 */
export async function sendMail({ to, subject, html, text, replyTo }: MailInput): Promise<void> {
  if (!env.GMAIL_USER || !env.GMAIL_APP_PASSWORD) {
    if (env.NODE_ENV === "production") throw new Error("GMAIL_USER / GMAIL_APP_PASSWORD are not configured");
    // eslint-disable-next-line no-console
    console.log(`\n[mail:dev] to=${to}${replyTo ? ` replyTo=${replyTo}` : ""}\nsubject: ${subject}\n${text}\n`);
    return;
  }
  try {
    await gmail().sendMail({
      from: { name: oneLine(env.MAIL_FROM_NAME), address: env.GMAIL_USER },
      to,
      subject: oneLine(subject),
      html,
      text,
      ...(replyTo && { replyTo }),
    });
  } catch (err) {
    logger.error({ err }, "Gmail rejected the email");
    throw err instanceof Error ? err : new Error("Could not send the email");
  }
}
