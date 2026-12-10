# BE-01 — Monorepo + Express server bootstrap

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** none
**Reference:** `architecture.md` §3, §8 · `reference/original-root-README.md` §5 · `reference/original-server-README.md` §1–2

## Goal
Root npm workspaces (`client`, `server`, `shared`) and an Express 5 + TypeScript server that boots, validates env, logs, applies security middleware and answers a health check.

## Files
- `package.json`
- `shared/package.json`
- `shared/src/index.ts`
- `shared/src/constants.ts`
- `server/package.json`
- `server/tsconfig.json`
- `server/src/config/env.ts`
- `server/src/config/logger.ts`
- `server/src/app.ts`
- `server/src/server.ts`
- `server/.env.example`
- `.gitignore`
- `.editorconfig`

## Spec
Root `package.json`: `"workspaces": ["shared","server","client"]`, scripts `dev` (concurrently server+client), `build`, `lint`, `typecheck`.
`shared` package name `@rohan/shared`, exports TS source (`"main": "src/index.ts"`); server runs it via `tsx`, client via `transpilePackages`.
`shared/src/constants.ts`:
```ts
export const CONTENT_STATUS = ["draft","published"] as const;
export const PROJECT_CATEGORIES = ["fullstack","frontend","backend"] as const;
export const POST_SOURCES = ["original","linkedin","facebook"] as const;
export const VIDEO_PLATFORMS = ["youtube","facebook","linkedin","instagram","vimeo","other"] as const;
export const VIDEO_CATEGORIES = ["nextjs-react","mongodb-backend","nodejs-systems","ui-tailwind"] as const;
export const SKILL_CATEGORIES = ["frontend","backend","database","tools"] as const;
export const TIMELINE_TYPES = ["experience","education"] as const;
export const COUNTER_SOURCES = ["posts","videos","projects"] as const;
export const MESSAGE_SUBJECTS = ["project","job","collaboration","other"] as const;
export const MESSAGE_BUDGETS = ["1k-3k","3k-8k","8k-plus"] as const;
export const MESSAGE_STATUS = ["unread","read","replied","archived"] as const;
export const SECTION_KEYS = ["hero","about","skills","journey","projects","team","blog","videos","contact"] as const;
export const UPLOAD_FOLDERS = ["hero","about","projects","team","posts","videos","settings","cv"] as const;
```
Server deps: `express@5 mongoose zod jsonwebtoken bcrypt cookie-parser helmet cors express-rate-limit hpp multer cloudinary resend pino pino-http sanitize-html slugify` · dev: `typescript tsx vitest supertest mongodb-memory-server @types/*`.
`env.ts` Zod-validates every server var in `architecture.md` §8 (Cloudinary/Resend optional in development) and exits on failure.
`app.ts`: `helmet()`, `cors({ origin: env.CLIENT_URL, credentials: true })`, `hpp()`, `express.json({ limit: "1mb" })`, `cookieParser()`, `pino-http`, `app.set("trust proxy", 1)`, `GET /api/v1/health → { success:true, data:{ status:"ok" } }`. Export `app` (no listen). `server.ts` listens.

## Tasks
- [x] **1.** Create root workspaces, `.gitignore` (node_modules, .env*, dist, .next), `.editorconfig`.
- [x] **2.** Create `shared/` with `constants.ts` and `index.ts`.
- [x] **3.** Create `server/` package, tsconfig (strict, `@/*` path), scripts `dev/build/start/test/seed`.
- [x] **4.** Write `config/env.ts` and `.env.example`.
- [x] **5.** Write `config/logger.ts` (pino, redact cookie/authorization/password).
- [x] **6.** Write `app.ts` with middleware + health route, and `server.ts`.
- [x] **7.** Add root `dev` script with `concurrently` (server yellow, client cyan).

## Acceptance
- `npm run dev -w server` → `GET http://localhost:5000/api/v1/health` returns the envelope.
- Missing `MONGODB_URI` makes the server exit with a readable Zod error.
- `import { CONTENT_STATUS } from "@rohan/shared"` compiles in server.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
