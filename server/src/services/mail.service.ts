import { Resend } from "resend";
import { env } from "@/config/env";
import { logger } from "@/config/logger";

export type MailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

let client: Resend | null = null;
const resend = () => (client ??= new Resend(env.RESEND_API_KEY));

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
 * Sends through Resend. With no API key in development / test the mail is logged to the console instead.
 * Throws when the provider fails (or when there is no key in production) so callers can decide what to do.
 */
export async function sendMail({
  to,
  subject,
  html,
  text,
  replyTo,
}: MailInput): Promise<void> {
  if (!env.RESEND_API_KEY) {
    if (env.NODE_ENV === "production")
      throw new Error("RESEND_API_KEY is not configured");
    // eslint-disable-next-line no-console
    console.log(
      `\n[mail:dev] to=${to}${replyTo ? ` replyTo=${replyTo}` : ""}\nsubject: ${subject}\n${text}\n`,
    );
    return;
  }
  if (!env.MAIL_FROM) throw new Error("MAIL_FROM is not configured");
  const { error } = await resend().emails.send({
    from: env.MAIL_FROM,
    to,
    subject: oneLine(subject),
    html,
    text,
    ...(replyTo && { replyTo }),
  });
  if (error) {
    logger.error({ err: error }, "Resend rejected the email");
    throw new Error(error.message);
  }
}
