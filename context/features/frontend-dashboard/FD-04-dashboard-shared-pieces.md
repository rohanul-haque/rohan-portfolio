# FD-04 — Shared dashboard pieces

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-03, BE-06, BE-07
**Reference:** every admin Stitch screen (page header, Show Section switch, tabs with counts, search, upload cards, delete)

## Goal
Reusable pieces every editor page uses, so pages stay consistent.

## Files
- `client/src/components/dashboard/section-visibility-switch.tsx`
- `client/src/components/dashboard/status-tabs.tsx`
- `client/src/components/dashboard/search-input.tsx`
- `client/src/components/dashboard/image-uploader.tsx`
- `client/src/components/dashboard/file-uploader.tsx`
- `client/src/components/dashboard/confirm-delete.tsx`
- `client/src/components/dashboard/editor-dialog.tsx`
- `client/src/components/dashboard/tag-input.tsx`
- `client/src/components/dashboard/lines-textarea.tsx`

## Spec
| Piece | Behaviour | Library parts |
|---|---|---|
| `SectionVisibilitySwitch sectionKey` | reads settings, `PATCH /admin/settings/sections` optimistically, toast, updates "Section Visible/Hidden" badge | `switch`, `badge` |
| `StatusTabs items counts` | "All (12) · Published (10) · Featured (4) · Draft (2)", syncs `?status=` | `tabs` |
| `SearchInput` | debounced 300ms, syncs `?q=` | `input-group` |
| `ImageUploader value onChange folder hint` | preview frame, file name + dimensions ("512 × 540 • Public Hero Card"), Replace/Remove, progress, errors | `image-card`, `button`, `progress` |
| `FileUploader accept=pdf` | CV upload or paste URL | `input`, `button` |
| `ConfirmDelete` | "Delete X?" danger confirm | `alert-dialog` |
| `EditorDialog` | large dialog with icon + title + subtitle, scroll body, sticky footer Cancel / ✓ Save, dirty-guard confirm on close | `dialog`, `button` |
| `TagInput` | Enter/comma adds chips, backspace removes | `input`, `badge` |
| `LinesTextarea` | "one per line" textarea ⇄ `string[]` | `textarea` |

## Tasks
- [ ] **1.** SectionVisibilitySwitch.
- [ ] **2.** StatusTabs + SearchInput.
- [ ] **3.** ImageUploader + FileUploader.
- [ ] **4.** ConfirmDelete + EditorDialog.
- [ ] **5.** TagInput + LinesTextarea.
- [ ] **6.** Add them to the UI-kit page.

## Acceptance
- All pieces use only library components; uploading an image returns a MediaRef shown in the preview.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
