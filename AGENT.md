# AGENT.md — Rohanul Haque Rohan Portfolio + RHR Admin

> Read this file at the start of **every** session. It is the single entry point for any AI agent (Claude Code, etc.) working in this repo.

## 1. What this project is
A full-stack, fully dynamic, SEO-first personal portfolio for **Rohanul Haque Rohan (রোহানুল হক রোহান)**, MERN Stack Developer from Dhaka, Bangladesh, plus a private dashboard (**RHR Admin**) that controls every piece of content. Blog posts are written by hand in a rich-text editor (Tiptap); videos are added by pasting a link (YouTube / Facebook / LinkedIn / Instagram). Only **published** content appears on the public site.

**The UI must look like the Stitch screens** in `context/reference/stitch/` — built with neobrutalism.dev components.

Main business goal: searching **"Rohanul Haque Rohan"** (and Bangla / spelling variants) shows this site first.

## 2. Stack (fixed)
| Part | Tech |
|---|---|
| Frontend (`client/`) | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, **neobrutalism.dev** components (shadcn registry) — default components only |
| Backend (`server/`) | Node.js 20+, Express 5, TypeScript, MongoDB + Mongoose |
| Shared code (`server/src/shared/` and `client/src/shared/`) | Zod schemas + constants, kept as two copies so each app builds and deploys on its own; both import `@/shared`. **When a schema or constant changes, change both copies.** |
| Validation | Zod |
| Auth | bcrypt (cost 12) + JWT in httpOnly cookie `token` |
| Media | Cloudinary |
| Rich text | Tiptap (dashboard editor) → HTML sanitised on the server |
| Email | Nodemailer + Gmail SMTP |
| Layout | Two independent apps, `client/` and `server/`, each with its own `package.json`, lockfile and `node_modules` (no workspaces, no root `package.json`) |

## 3. Read order
1. `AGENT.md` (this file)
2. `context/ai-workflow-rules.md` — how you must work
3. `context/project-overview.md` — scope, pages, dashboard, phases, decisions
4. `context/architecture.md` — system design, folders, data flow, API conventions, models list
5. `context/code-standards.md` — coding rules
6. `context/ui-context.md` — neobrutalism.dev setup, tokens, component map, design rules (frontend tasks)
7. `context/seo.md` — SEO rules (public-site tasks)
8. `context/screen-inventory.md` — every Stitch screen → route, and the gaps already resolved
9. `context/progress-tracker.md` — what's done
10. **The one feature file you were given**, e.g. `context/features/backend/BE-14-projects.md`

`context/features/README.md` is the index and the build order.
`context/reference/` holds the original READMEs, design prompts, the design-system md, and the Stitch HTML screens (`reference/stitch/*.html`) — use them as visual/behaviour reference.

## 4. How to work (summary — full rules in ai-workflow-rules.md)
- **One feature file per session.** Implement every task in it, in order, and nothing outside it.
- Check the file's **Depends on**. If a dependency isn't ✅ in `progress-tracker.md`, stop and tell the user.
- Plan first (list files to create/change), then code, then verify (lint, typecheck, tests, visual check), then update the tracker.
- Unclear or conflicting? **Ask one clear question** instead of guessing.

## 5. Non-negotiable rules
1. **UI = neobrutalism.dev default components** from `@/components/ui/*`, installed by the shadcn CLI. Never hand-build a Button/Card/Input/Dialog/Badge/Tabs/Table/etc. Never edit `components/ui/*`. Compose them in `components/sections`, `components/site`, `components/dashboard`.
2. **Tokens only**: `bg-main`, `bg-background`, `bg-secondary-background`, `text-foreground`, `border-border`, `shadow-shadow`, `rounded-base`… No hard-coded hex colours, no gradients, blur, glassmorphism, soft shadows.
3. **Server Components by default** on the public site. `"use client"` only for the islands the feature file names.
4. **Nothing hard-coded**: all content comes from the API. Sample text from the Stitch screens goes only into the seed script.
5. **Public API returns only published content**: `status: "published"` (and `publishedAt <= now`), lists `isVisible: true`.
6. **Match the Stitch screen** named in the feature file (layout, sections, copy structure, states) — in light and dark.
7. **Every dashboard write triggers on-demand revalidation** of the right cache tags.
8. **Validate every input** with the shared Zod schema (server `validate()` middleware + client `zodResolver`).
9. **Security**: no secrets in code, rate-limit login/contact, rich-text HTML sanitised on the server before saving.
10. TypeScript strict, no `any`, no `@ts-ignore`.

## 6. Commands
```bash
# install once per app
cd server && npm install
cd client && npm install
# run (two terminals)
cd server && npm run dev         # API on PORT from server/.env
cd client && npm run dev         # site + dashboard on :3000
# checks
cd server && npm run typecheck && npm run test
cd client && npm run typecheck && npm run lint
cd server && npm run seed        # first admin + default content
# add a UI component (inside client/)
npx shadcn@latest add https://neobrutalism.dev/r/<component>.json
```
URLs: site http://localhost:3000 · dashboard http://localhost:3000/dashboard/login · API http://localhost:<PORT>/api/v1 (`PORT` in `server/.env`; `NEXT_PUBLIC_API_URL` in `client/.env.local` must use the same port)

## 7. Definition of done (every feature)
- All tasks in the feature file ticked `[x]`.
- `typecheck` passes in `server/` and `client/`, `lint` passes in `client/`, server tests pass.
- Acceptance list in the feature file verified.
- Frontend: checked in light + dark at 360/768/1280 px.
- `context/progress-tracker.md` updated (status, date, note).
- Final reply: files changed, how to test, suggested commit message.
