# FD-15 — Rich-text editor (Tiptap)

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** DS-02, DS-03
**Reference:** `reference/stitch/admin-blog-modal.html` (toolbar: H2, H3, B, I, U, List, Code, Quote, Link)

## Goal
A controlled `RichTextEditor` component that outputs HTML matching what the server allows and looks like `.prose-brutal`.

## Files
- `client/src/components/dashboard/blog/rich-text-editor.tsx`
- `client/src/components/dashboard/blog/editor-toolbar.tsx`

## Spec
Packages: `@tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-link @tiptap/extension-underline @tiptap/extension-image @tiptap/extension-placeholder` (Tiptap v3 — check current docs). Extensions limited to: headings 2–3, bold, italic, underline, strike, bulletList, orderedList, blockquote, code, codeBlock, link (no javascript:), image (insert via `ImageUploader` folder posts), hardBreak, horizontalRule.
Toolbar: library `toggle-group` / icon `Button`s with active state + `Tooltip`s: H2, H3, B, I, U, List, Ordered list, Code, Code block, Quote, Link (popover with URL input), Image, Undo/Redo. Editor content area has `.prose-brutal` + border + min-height 320px. Props `{ value: string; onChange(html: string): void }`, `immediatelyRender: false` for SSR safety. Load with `next/dynamic` `ssr:false`.

## Tasks
- [ ] **1.** Install Tiptap packages.
- [ ] **2.** Build toolbar with active states.
- [ ] **3.** Build editor (controlled) with link popover and image insert.
- [ ] **4.** Add to UI-kit page.

## Acceptance
- Output HTML contains only tags in the server allow-list; editor looks like the public article body.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
