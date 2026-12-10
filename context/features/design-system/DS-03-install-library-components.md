# DS-03 — Install the neobrutalism.dev components used by the screens

**Layer:** Design system (client) · **Phase:** 1 · **Depends on:** DS-01
**Reference:** `ui-context.md` §4 · `reference/original-client-README.md` §1.1

## Goal
All components needed by the Stitch screens are installed in `client/src/components/ui/` via the CLI, plus a script to reinstall them.

## Files
- `client/scripts/add-neo-components.sh`
- `client/src/components/ui/*`

## Spec
Install (each = `npx shadcn@latest add https://neobrutalism.dev/r/<name>.json --yes`):
`accordion alert alert-dialog avatar badge breadcrumb button card chart checkbox collapsible dialog dropdown-menu empty field form image-card input input-group label marquee navigation-menu native-select pagination popover progress scroll-area select sheet sidebar skeleton spinner switch table tabs textarea toast toggle toggle-group tooltip calendar date-picker`
- The script loops over the list and prints the ones that failed; failed ones are copied manually from their docs page.
- Also install deps they need (sonner for toast, recharts for chart, etc. — the CLI does this).

## Tasks
- [x] **1.** Write `scripts/add-neo-components.sh` with the list above (and `"ui:add": "bash scripts/add-neo-components.sh"` in client package.json).
- [x] **2.** Run it; install any failed component manually from neobrutalism.dev.
- [x] **3.** Add `<Toaster />` (from the toast component) to the root layout.
- [x] **4.** Create a dev-only page `src/app/dashboard/_ui-kit/page.tsx` (or `/ui-kit` gated by NODE_ENV) rendering one of each component in light/dark for visual QA.

## Acceptance
- Every listed component exists in `components/ui/` and the UI-kit page renders without errors.
- `npm run typecheck -w client` passes.

## Out of scope
Editing any component file. Custom variants (ask first).

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
