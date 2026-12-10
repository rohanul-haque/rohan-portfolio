# BE-05 — Auth: login, logout, me, change password

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-04
**Reference:** `architecture.md` §7 · `reference/original-server-README.md` §4.2, §5 · `reference/stitch/admin-login.html`

## Goal
Cookie-based JWT auth for the single admin, with lockout, rate limits and a `requireAuth` middleware for all `/admin` routes.

## Files
- `shared/src/schemas/auth.ts`
- `server/src/services/auth.service.ts`
- `server/src/controllers/auth.controller.ts`
- `server/src/routes/auth.routes.ts`
- `server/src/middleware/auth.ts`
- `server/src/middleware/rateLimit.ts`
- `server/src/routes/admin/index.ts`

## Spec
Schemas:
```ts
export const loginSchema = z.object({ email: z.email("Please enter a valid email").trim().toLowerCase(), password: z.string().min(8).max(128) });
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(12).max(128), confirmPassword: z.string() })
  .refine(d => d.newPassword === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
```
| Method | Path | Behaviour |
|---|---|---|
| POST | `/auth/login` | rate limit 5 / 15 min per IP; lock 15 min after 5 fails (`423 ACCOUNT_LOCKED`); generic `401 "Invalid email or password"` for unknown email or wrong password (compare against a dummy hash for unknown emails); success → JWT `{ sub }` (`JWT_EXPIRES_IN`=7d) in cookie `token` (`httpOnly, secure in prod, sameSite:"lax", domain: COOKIE_DOMAIN, maxAge 7d, path "/"`) → `{ admin }` |
| POST | `/auth/logout` | clear cookie with identical options → 204 |
| GET | `/auth/me` | `requireAuth` → admin |
| PATCH | `/auth/password` | `requireAuth`; verify current; hash new; set `passwordChangedAt` |
`requireAuth`: read cookie `token` (or `Authorization: Bearer`), verify, reject tokens issued before `passwordChangedAt`, load admin, set `req.admin` (declaration merging). `routes/admin/index.ts` = `Router()` with `requireAuth` applied once; later features mount on it.
Extra: `originCheck` middleware rejects non-GET requests whose `Origin` ≠ `CLIENT_URL` (CSRF defence).

## Tasks
- [ ] **1.** Add auth schemas to shared.
- [ ] **2.** Write rate limiters (`loginLimiter`, `contactLimiter` for later).
- [ ] **3.** Write auth service (login with lockout, change password).
- [ ] **4.** Write controllers + routes; mount `/api/v1/auth`.
- [ ] **5.** Write `requireAuth` + admin router; mount `/api/v1/admin`.
- [ ] **6.** Write `originCheck` and apply to `/auth` and `/admin`.
- [ ] **7.** Tests: login ok sets cookie; wrong password 401; 6th try 429; `/admin/*` without cookie 401; logout clears cookie.

## Acceptance
- All tests pass; error message never reveals whether the email exists.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
