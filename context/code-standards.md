# Code Standards

## General
- TypeScript **strict** + `noUncheckedIndexedAccess`. No `any`, no `@ts-ignore`, no unproven `!`.
- Types come from Zod: `export type ProjectInput = z.infer<typeof projectCreateSchema>`.
- Small functions, early returns, no nested ternaries in JSX.
- Prettier (+ `prettier-plugin-tailwindcss`) and ESLint flat config. Format on save.
- Imports: `@/` alias in client, `@/` alias in server (`tsconfig paths` + `tsx`), `@/shared` for schemas/constants in both apps (each has its own copy in `src/shared`).

## Naming
| Thing | Style | Example |
|---|---|---|
| Files | kebab-case (React component files may be PascalCase if the generator does so — be consistent per folder) | `project-card.tsx`, `projects.service.ts` |
| React components | PascalCase | `ProjectCard` |
| Hooks | `useX` | `useMessages` |
| Zod schemas | camelCase + `Schema` | `postCreateSchema` |
| Constants/enums | UPPER_SNAKE | `POST_STATUS` |
| Mongoose models | PascalCase singular | `Post` → `posts` |
| Routes | kebab-case plural | `/admin/posts/:id` |
| Env vars | UPPER_SNAKE | `MONGODB_URI` |

## Backend (`server/`)
- Layers: `models/` → `services/` → `controllers/` → `routes/`. Controllers read `res.locals.body/query/params` (set by `validate`), call a service, send the envelope. **No DB calls in controllers or routes.**
- Services throw `ApiError(status, code, message, details?)`; never touch `res`.
- Express 5 forwards async errors automatically — no try/catch just to call `next`.
- Reads use `.lean()` and projections; lists are paginated.
- Never pass raw request objects to queries; `mongoose.set("sanitizeFilter", true)`.
- Every admin write calls `revalidate([...tags])` (fire-and-forget; never fails the request).
- External calls (Cloudinary, Gmail mail) live behind small service functions so tests can mock them.
- pino logger; redact `cookie`, `authorization`, `password`, tokens.

## Frontend (`client/`)
- **Server Components by default.** `"use client"` only for state/effects/browser APIs/event handlers; keep client components leaf-sized.
- Public data: server fetchers in `lib/api.ts` with cache tags. No `useEffect` data fetching on public pages.
- Public filters/search/pagination use `searchParams` + `<Link>` / `<form method="get">`.
- Every public route exports `generateMetadata` (see `seo.md`).
- `next/image` for every image (`alt`, `sizes`; hero `priority`). Cloudinary URLs get `f_auto,q_auto`.
- UI only from `@/components/ui/*`. Layout classes (grid, flex, gap, max-w, padding, `rotate-[-2deg]`) are fine; don't override colours/borders/shadows of library components.
- Dashboard: TanStack Query (`useQuery`/`useMutation`), invalidate keys after writes, toast success/error.
- Forms: React Hook Form + `zodResolver(sharedSchema)` + library `form`/`field`; map server `error.details` to `setError`.
- Blog bodies are Tiptap HTML, **sanitised on the server** before saving and rendered inside `.prose-brutal` with `dangerouslySetInnerHTML` (the only allowed use). Never render unsanitised HTML.
- Accessibility: `aria-label` on icon-only buttons, one `<h1>` per page, logical heading order, visible focus.

## Shared code (`server/src/shared/` + `client/src/shared/`)
- Two copies of the same files so client and server deploy independently. Change a schema or constant in **both** copies in the same commit. The client copy leaves out server-only files (e.g. `schemas/stats.ts`).
- `src/shared/schemas/<resource>.ts` exports create/update/query schemas and inferred types.
- `src/shared/constants.ts` exports every enum (statuses, platforms, categories, section keys). Never redefine an enum inside client or server.

## Testing
- Server: Vitest + Supertest + mongodb-memory-server. Minimum per route group: happy path, validation error, auth required (admin), not found. Mock Cloudinary and the mail service.
- Importers: anonymised fixtures in `server/src/tests/__fixtures__/`.
- Client: lint + typecheck; Playwright smoke tests later (OPS).

## Git
- Branch per feature: `feat/BE-14-projects`.
- Conventional Commits: `feat(posts): add tiptap editor dialog`, `fix(auth): clear cookie domain on logout`.
- Never commit `.env*` (except `.env.example`).
