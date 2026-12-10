# FD-19 — Contact & Messages inbox

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-04, BE-17
**Reference:** `reference/stitch/admin-messages.html`

## Goal
Header ("3 Unread" badge, Show Section key `contact`, Mark All Read), StatusTabs (All / Unread / Replied / Archived), search, list pane (name, relative time, New/Replied, subject, preview; unread bold with main left border) and reader pane (subject, From name <email> • time, Budget + subject chips, body with line breaks, Quick Reply textarea + Send Reply, Open Mail App, Mark Unread, Archive, Delete).

## Files
- `client/src/app/dashboard/messages/page.tsx`
- `client/src/components/dashboard/messages/message-list.tsx`
- `client/src/components/dashboard/messages/message-reader.tsx`
- `client/src/lib/relative-time.ts`

## Spec
URL `?id=&status=&q=`. Opening a message calls `GET /admin/messages/:id` (marks read) and invalidates unread count. Body rendered as plain text (never HTML). Mobile: list → reader with back button. Library `scroll-area`, `item`/`card`, `textarea`, `button`, `alert-dialog`.

## Tasks
- [ ] **1.** List pane.
- [ ] **2.** Reader pane + actions.
- [ ] **3.** Reply flow with toast + error alert (502).
- [ ] **4.** Mobile two-step layout.
- [ ] **5.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Sidebar unread badge decreases when a message is opened.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
