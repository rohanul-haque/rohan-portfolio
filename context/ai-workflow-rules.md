# AI Workflow Rules

These rules are for the AI agent (Claude Code in VS Code) building this project.

## 1. Session start
1. Read `AGENT.md` and the context files it lists (skip `ui-context.md` and `seo.md` for backend-only features).
2. Open the feature file you were given. Read it fully before writing code.
3. Check its **Depends on** line against `progress-tracker.md`. If any dependency isn't ✅ Done → stop and report.
4. If the feature file references a Stitch export (e.g. `context/reference/stitch/projects.html`), open it and copy structure, spacing, text and section order from it.

## 2. Plan before code
- Write a short plan: the files you will create/change and the order. Keep it to the tasks listed in the feature file.
- If a task is ambiguous or conflicts with another context file → ask one clear question, don't guess.

## 3. Implementation rules
- Implement tasks **in order**, one at a time. After each task, make sure the app still compiles.
- **Only what the file asks for.** No extra features, no "nice to have" refactors, no new dependencies that aren't listed (ask first).
- **UI**: use neobrutalism.dev components from `@/components/ui/*`. If a needed component isn't installed yet, install it with the CLI command from `context/ui-context.md`. Never write your own Button/Card/Input/Dialog/etc. Never restyle a library component by editing its file; use its variants and `className` for layout only (margin, grid, width).
- **Server first**: pages and sections are Server Components. Use `"use client"` only for the islands named in the feature file.
- **Validation**: every API input is validated with the shared Zod schema. Forms use the same schema with `zodResolver`.
- **Types**: no `any`, no `@ts-ignore`. Infer types from Zod.
- **Secrets**: never hard-code. New env vars → add to `.env.example` and the env schema.
- **Content**: real text comes from the database. Sample text from Stitch goes only into the seed script.

## 4. Verify
- `npm run lint` and `npm run typecheck` must pass.
- Backend features: write/extend tests named in the file; run `npm run test` inside `server/`.
- Frontend features: run the page, compare with the Stitch export in light **and** dark mode at 375px, 768px and 1280px.
- Go through the **Acceptance** list of the feature file and confirm each item.

## 5. Finish
1. Tick `[x]` every finished task in the feature file.
2. Update `context/progress-tracker.md`: status → ✅ Done, date, short note.
3. Reply with: what changed (files), how to test (commands/URLs), anything left open.
4. Suggest a commit message (Conventional Commits): `feat(projects): add projects model and indexes`.

## 6. Never
- Never delete or rewrite other features' code to make yours work — report the conflict.
- Never disable lint rules, tests or TypeScript strictness to pass checks.
- Never commit `.env` files or secrets.
- Never change `context/` rules or the plan unless the user asks.

## 7. Feature file anatomy (what you'll find in each file)
| Block | Meaning |
|---|---|
| **ID / Layer / Phase** | e.g. `BE-14 · Backend · Phase 1` |
| **Depends on** | feature IDs that must be ✅ first |
| **Reference** | Stitch screen / original README section / design prompt to look at |
| **Goal** | one paragraph: what exists when done |
| **Files** | files to create or edit |
| **Spec** | models, Zod schemas, endpoints, props, components to use |
| **Tasks** | ordered checkboxes — do them in order |
| **Acceptance** | how to prove it works |
| **Out of scope** | things that belong to another feature — don't build them |

## 8. Prompt templates the user will send
- "Read AGENT.md. Implement `context/features/backend/BE-07-site-settings.md` exactly."
- "Continue BE-07 — tasks 4 to 6 are left."
- "Fix: <bug>. It's part of FS-11. Don't touch other features."
For the last one: fix only inside the named feature's files unless the fix truly needs another file — then say why first.
