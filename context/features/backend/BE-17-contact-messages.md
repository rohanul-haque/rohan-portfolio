# BE-17 — Contact form + messages inbox + email reply

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-07
**Reference:** `reference/stitch/contact.html` · `reference/stitch/admin-messages.html` · `reference/stitch/admin-overview.html` (recent messages)

## Goal
Visitors send messages; admin reads, replies by email, archives; admin gets an email notification.

## Files
- `shared/src/schemas/message.ts`
- `server/src/models/ContactMessage.ts`
- `server/src/services/mail.service.ts`
- `server/src/services/message.service.ts`
- `server/src/routes/admin/messages.routes.ts`
- `server/src/routes/public.routes.ts`

## Spec
```ts
ContactMessage { name (2–80), email, subject: MESSAGE_SUBJECTS, budget?: MESSAGE_BUDGETS, message (10–1000),
                 status: "unread"|"read"|"replied"|"archived", readAt?, replies: [{ body, sentAt }],
                 meta: { ipHash, userAgent, pageUrl } }
```
`contactSchema` includes honeypot `website: z.string().max(0).optional()`. Label maps `SUBJECT_LABELS`, `BUDGET_LABELS` in shared.
| Method | Path | Notes |
|---|---|---|
| POST | `/public/contact` | `contactLimiter` 5/h/IP; honeypot filled → 201 but discard; save; notify `CONTACT_TO_EMAIL` via Resend (async, failure logged) |
| GET | `/admin/messages` | `?status&q&page` + counts per status |
| GET | `/admin/messages/unread-count` | `{ count }` |
| GET | `/admin/messages/:id` | marks `read` if unread |
| PATCH | `/admin/messages/:id` | `{ status }` |
| POST | `/admin/messages/:id/reply` | `{ body }` → Resend (`replyTo` admin, subject `Re: <subject label>`) → push reply, status `replied`; provider failure → 502 `UPSTREAM_ERROR` |
| POST | `/admin/messages/mark-all-read` | |
| DELETE | `/admin/messages/:id` | |
`mail.service.ts`: `sendMail({ to, subject, html, text, replyTo })`; console transport in development when no API key.

## Tasks
- [x] **1.** Schemas + label maps in shared.
- [x] **2.** Model + indexes `{status, createdAt:-1}`, text.
- [x] **3.** Mail service (Resend + dev console).
- [x] **4.** Public submit with honeypot + limiter + notify.
- [x] **5.** Admin list/detail/status/reply/mark-all/delete/unread-count.
- [x] **6.** Tests (mail mocked).

## Acceptance
- 6th submission within an hour from one IP → 429.
- Reply failure leaves status unchanged and returns 502.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
