# FD-11 — Core Team add/edit dialog

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-10
**Reference:** `reference/stitch/admin-team-modal.html`

## Goal
"Add / Edit Team Member" dialog: Profile Photo (uploader with live initials fallback preview), Full Name, Role / Designation Badge, Short Bio (added), Display Order, Active Status, Facebook / LinkedIn / GitHub URLs.

## Files
- `client/src/components/dashboard/team/team-dialog.tsx`

## Spec
RHF + `teamMemberSchema`; `ImageUploader` folder team; initials preview computed from the name as you type.

## Tasks
- [ ] **1.** Build dialog + mutations.
- [ ] **2.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Saving without a photo shows the initials tile on the public site.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
