# DS-02 — Fonts, dark mode, dot grid and rich-text prose styles

**Layer:** Design system (client) · **Phase:** 1 · **Depends on:** DS-01
**Reference:** `ui-context.md` §2–3, §7 · `reference/stitch/blog-detail.html` `<style>` block

## Goal
Global look is complete: Space Grotesk / Hind Siliguri / Space Mono via `next/font`, theme switching with next-themes, dotted background, mobile 3px shadow, reduced-motion handling, and `.prose-brutal` styles for Tiptap HTML.

## Files
- `client/src/app/layout.tsx`
- `client/src/components/site/theme-provider.tsx`
- `client/src/app/globals.css`
- `client/src/lib/utils.ts`

## Spec
- Fonts: Space Grotesk 500/700/800/900, Hind Siliguri 500/700 (`bengali`,`latin`), Space Mono 400/700 → CSS vars `--font-space-grotesk`, `--font-hind-siliguri`, `--font-space-mono`; map to `--font-sans`, `--font-bangla`, `--font-mono`.
- `ThemeProvider` (client) = next-themes `attribute="class"`, `defaultTheme="light"`, `enableSystem`, `disableTransitionOnChange`. `<html suppressHydrationWarning>`.
- Utilities in `globals.css`: `.bg-dot-grid` (+ dark), `@media (max-width:767px)` shadow/offset 3px, `@media (prefers-reduced-motion)` disables marquee + press transforms.
- `.prose-brutal`: h2 800 1.5rem, h3 700 1.25rem, p 1rem/1.7, ul/ol, li, inline `code` (Space Mono, 1.5px border, 4px radius), `pre` (#16181F bg, 2px border, 5px radius), `blockquote` (accent-yellow bg, 2px border, bold, 2px shadow), `a` (2px underline, offset 4px), `img` (2px border, radius), dark variants. Use tokens where possible.
- `lib/utils.ts`: `cn()` (already from init), `isBangla(text)` = `/[\u0980-\u09FF]/.test(text)`, `formatCompact(n)` (`Intl.NumberFormat("en",{notation:"compact"})`), `formatDate(d)` ("Dec 04, 2026", Asia/Dhaka).

## Tasks
- [x] **1.** Load the three fonts in the root layout and wire the CSS variables.
- [x] **2.** Add ThemeProvider and wrap the app.
- [x] **3.** Add `.bg-dot-grid`, mobile shadow and reduced-motion rules.
- [x] **4.** Add `.prose-brutal` styles (light + dark) adapted from the Stitch blog-detail style block.
- [x] **5.** Add the helper functions to `lib/utils.ts`.

## Acceptance
- Headings render in Space Grotesk, Bangla text with `font-bangla` renders in Hind Siliguri.
- Toggling `class="dark"` switches every token with no flash on reload.
- A sample HTML string inside `.prose-brutal` looks like `reference/stitch/blog-detail.html` body.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
