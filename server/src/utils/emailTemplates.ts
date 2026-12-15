import { escapeHtml } from "@/services/mail.service";

// Email clients ignore external CSS and most modern layout, so everything is a table with inline styles.
// Colours mirror the site's neobrutalism look (blue header, hard black borders, yellow accent).
const INK = "#000000";
const BLUE = "#88AAEE";
const YELLOW = "#FDDB5B";
const PAPER = "#FFFFFF";
const PAGE = "#DFE5F2";
const MUTED = "#555555";
const FONT = "'Space Grotesk','Hind Siliguri',-apple-system,'Segoe UI',Roboto,Arial,sans-serif";

type Shell = {
  /** Hidden preview line shown next to the subject in the inbox. */
  preheader: string;
  /** Brand shown in the header and footer. */
  brand: string;
  /** Small caption above the title, e.g. "New message". */
  kicker: string;
  title: string;
  /** Already-escaped inner HTML. */
  body: string;
  footer: string;
};

function shell({ preheader, brand, kicker, title, body, footer }: Shell): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${PAGE};font-family:${FONT};color:${INK};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAGE};padding:24px 12px;">
<tr><td align="center">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${PAPER};border:2px solid ${INK};border-radius:8px;box-shadow:6px 6px 0 0 ${INK};">
    <tr><td style="background:${BLUE};padding:18px 24px;border-bottom:2px solid ${INK};border-radius:6px 6px 0 0;">
      <span style="font-size:20px;font-weight:800;letter-spacing:-0.3px;color:${INK};">${escapeHtml(brand)}</span>
    </td></tr>
    <tr><td style="padding:28px 24px 8px 24px;">
      <span style="display:inline-block;background:${YELLOW};border:2px solid ${INK};border-radius:6px;padding:3px 10px;font-size:11px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;">${escapeHtml(kicker)}</span>
      <h1 style="margin:14px 0 0 0;font-size:24px;line-height:30px;font-weight:800;color:${INK};">${escapeHtml(title)}</h1>
    </td></tr>
    <tr><td style="padding:12px 24px 28px 24px;font-size:16px;line-height:26px;">${body}</td></tr>
    <tr><td style="padding:16px 24px;border-top:2px solid ${INK};background:#F4F6FB;border-radius:0 0 6px 6px;font-size:12px;line-height:18px;color:${MUTED};">${footer}</td></tr>
  </table>
</td></tr>
</table>
</body></html>`;
}

/** One labelled row of the details table. */
function row(label: string, valueHtml: string): string {
  return `<tr>
<td style="padding:8px 12px;border-bottom:1px solid #D5DAE6;width:96px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.4px;color:${MUTED};vertical-align:top;">${escapeHtml(label)}</td>
<td style="padding:8px 12px;border-bottom:1px solid #D5DAE6;font-size:15px;vertical-align:top;">${valueHtml}</td></tr>`;
}

/** A quoted block: the visitor's words, with a coloured bar like a chat bubble. */
function messageBlock(text: string): string {
  return `<div style="border:2px solid ${INK};border-left:8px solid ${BLUE};border-radius:6px;background:#FAFBFE;padding:14px 16px;white-space:pre-wrap;word-break:break-word;font-size:15px;line-height:24px;">${escapeHtml(text)}</div>`;
}

export type NotificationData = {
  brand: string;
  name: string;
  email: string;
  subject: string;
  budget: string;
  message: string;
  pageUrl?: string;
  receivedAt: Date;
};

/** Mail to the site owner when someone fills in the contact form. */
export function newMessageEmail(d: NotificationData): { html: string; text: string } {
  const when = d.receivedAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
  const mailto = `mailto:${encodeURIComponent(d.email)}?subject=${encodeURIComponent(`Re: ${d.subject}`)}`;
  const body = `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2px solid ${INK};border-radius:6px;border-collapse:separate;margin:0 0 20px 0;">
${row("From", `<strong>${escapeHtml(d.name)}</strong>`)}
${row("Email", `<a href="${mailto}" style="color:${INK};font-weight:700;">${escapeHtml(d.email)}</a>`)}
${row("Topic", escapeHtml(d.subject))}
${row("Budget", escapeHtml(d.budget))}
${row("Received", `${escapeHtml(when)} (Dhaka)`)}
</table>
<p style="margin:0 0 8px 0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.4px;color:${MUTED};">Message</p>
${messageBlock(d.message)}
<p style="margin:24px 0 0 0;"><a href="${mailto}" style="display:inline-block;background:${BLUE};color:${INK};text-decoration:none;font-weight:800;border:2px solid ${INK};border-radius:6px;padding:11px 22px;box-shadow:3px 3px 0 0 ${INK};">Reply to ${escapeHtml(d.name)}</a></p>`;
  const footer = `Sent by the contact form${d.pageUrl ? ` on ${escapeHtml(d.pageUrl)}` : ""}. Hit reply to answer ${escapeHtml(d.name)} directly.`;
  const text = [
    `New message from ${d.name} <${d.email}>`,
    `Topic: ${d.subject}`,
    `Budget: ${d.budget}`,
    `Received: ${when} (Dhaka)`,
    "",
    d.message,
  ].join("\n");
  return {
    html: shell({ preheader: `${d.name}: ${d.message.slice(0, 90)}`, brand: d.brand, kicker: "New message", title: d.subject, body, footer }),
    text,
  };
}

export type ReplyData = { brand: string; visitorName: string; subject: string; reply: string; original: string };

/** Mail to the visitor when the owner answers from the dashboard. */
export function replyEmail(d: ReplyData): { html: string; text: string } {
  const body = `
<p style="margin:0 0 16px 0;font-size:16px;">Hi ${escapeHtml(d.visitorName)},</p>
<div style="white-space:pre-wrap;word-break:break-word;font-size:16px;line-height:26px;">${escapeHtml(d.reply)}</div>
<p style="margin:24px 0 0 0;">Best regards,<br><strong>${escapeHtml(d.brand)}</strong></p>
<p style="margin:28px 0 8px 0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.4px;color:${MUTED};">Your original message</p>
${messageBlock(d.original)}`;
  const quoted = d.original
    .split("\n")
    .map((l) => `> ${l}`)
    .join("\n");
  const text = `Hi ${d.visitorName},\n\n${d.reply}\n\nBest regards,\n${d.brand}\n\n---\nYour original message:\n${quoted}`;
  return {
    html: shell({
      preheader: d.reply.slice(0, 100),
      brand: d.brand,
      kicker: "Reply",
      title: d.subject,
      body,
      footer: `You are receiving this because you contacted ${escapeHtml(d.brand)} through the website. Just reply to this email to continue the conversation.`,
    }),
    text,
  };
}
