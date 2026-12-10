# FD-09 — Experience & Education add/edit dialog

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-08
**Reference:** `reference/stitch/admin-experience-modal.html`

## Goal
"Add / Edit Timeline Entry" dialog with a Work / Education toggle that relabels fields.

## Files
- `client/src/components/dashboard/experience/timeline-dialog.tsx`

## Spec
`EditorDialog` + `toggle-group` (Work Experience | Education). Labels: Work → Period / Duration, Location & Work Type, Role / Job Title, Company Name, Summary, Key Highlights (One Per Line). Education → Period / Year, Location / Program Mode, Degree / Certification Title, Institution / University Name, Summary, Key Highlights / Coursework (One Per Line). Plus Visible `switch`. RHF + `zodResolver(timelineSchema)`; highlights via `LinesTextarea`; server errors via `applyServerErrors`.

## Tasks
- [ ] **1.** Build dialog with type toggle + relabelling.
- [ ] **2.** Create + update mutations, invalidate list, toast.
- [ ] **3.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Switching type keeps typed values; validation errors appear under fields.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
