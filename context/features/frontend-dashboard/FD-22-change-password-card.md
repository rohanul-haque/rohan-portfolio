# FD-22 — Change password card

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-21
**Reference:** No Stitch screen (gap G12) — style like the Settings cards

## Goal
"Account" card at the bottom of Settings: current password, new password, confirm, Save Password.

## Files
- `client/src/components/dashboard/settings/password-card.tsx`

## Spec
RHF + `changePasswordSchema`; `PATCH /auth/password`; success toast + reset; wrong current password → field error.

## Tasks
- [ ] **1.** Build card + mutation.

## Acceptance
- After changing, old password no longer logs in.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
