# DS-01 — Create the Next.js client and initialise neobrutalism.dev

**Layer:** Design system (client) · **Phase:** 1 · **Depends on:** BE-01
**Reference:** `ui-context.md` §1–2 · `reference/original-client-README.md` §1

## Goal
A Next.js 16 app in `client/` (TypeScript, Tailwind v4, App Router, `src/`) with neobrutalism.dev initialised and its palette replaced by the Rohan Neo-Brutal values, light + dark.

## Files
- `client/package.json`
- `client/components.json`
- `client/src/app/globals.css`
- `client/next.config.ts`
- `client/.env.example`
- `client/src/lib/env.ts`

## Spec
```bash
npx create-next-app@latest client --ts --tailwind --app --src-dir --eslint --import-alias "@/*"
cd client && npx shadcn@latest init https://neobrutalism.dev/r/styling/blue.json
```
- Replace `:root` / `.dark` values in `globals.css` with the exact block in `ui-context.md` §2 (keep variable names the library created).
- Add extra tokens: `--muted-foreground`, `--accent-yellow`, `--accent-pink`, `--accent-green` and map them in `@theme inline`.
- `next.config.ts`: `transpilePackages: ["@rohan/shared"]`, `images.remotePatterns` for `res.cloudinary.com`, `i.ytimg.com`.
- `lib/env.ts`: Zod-validate `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, server-only `REVALIDATE_SECRET`.

## Tasks
- [ ] **1.** Create the app with the command above inside the monorepo (workspace name `client`).
- [ ] **2.** Run the neobrutalism init command; commit the generated files untouched first.
- [ ] **3.** Replace palette values with the design-system values (light + dark) and add the extra tokens.
- [ ] **4.** Configure `next.config.ts` and `lib/env.ts`; add `client/.env.example`.
- [ ] **5.** Make `src/app/page.tsx` a temporary page showing a library Button in light/dark to verify.

## Acceptance
- `npm run dev -w client` serves http://localhost:3000 with a neobrutalism Button that has a black 2px border and 4px hard shadow.
- Background is `#DFE5F2` (light) and `#272933` when `<html class="dark">`.
- No hex colours anywhere except `globals.css`.

## Out of scope
Fonts and theme toggle (DS-02), installing other components (DS-03).

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
