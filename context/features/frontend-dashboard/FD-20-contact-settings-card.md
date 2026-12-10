# FD-20 — Public contact settings card

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-19
**Reference:** `reference/stitch/admin-messages.html` (Public Contact Section Settings)

## Goal
Card "Public Contact Section Settings — Synced Live": Public Contact Email, Phone / WhatsApp (added), Location Label, Timezone label (added), Response SLA, Availability Status Pill, Booking / Calendly URL, Save Contact Info.

## Files
- `client/src/components/dashboard/messages/contact-settings-card.tsx`

## Spec
RHF + `contactSettingsSchema`; `PUT /admin/settings/contact`; header button "Save Contact Info" submits this form.

## Tasks
- [ ] **1.** Build card + mutation.
- [ ] **2.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Changes show on /contact and Home contact section after save.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
