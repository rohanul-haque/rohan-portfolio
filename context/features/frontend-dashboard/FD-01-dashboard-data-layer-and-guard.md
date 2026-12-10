# FD-01 — Dashboard data layer, auth guard and session hook

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** DS-03, BE-05
**Reference:** `architecture.md` §7 · `reference/original-client-README.md` §5

## Goal
Client API helper with cookies, TanStack Query provider, `proxy.ts` route guard, `useMe()` and form-error helper.

## Files
- `client/src/lib/admin-api.ts`
- `client/src/lib/query-client.ts`
- `client/src/components/dashboard/providers.tsx`
- `client/src/proxy.ts`
- `client/src/hooks/use-me.ts`
- `client/src/lib/form-errors.ts`

## Spec
- `adminApi<T>(path, { method, body, formData })` → `fetch(API + "/admin" + path, { credentials: "include" })`; parses envelope; throws `AdminApiError { status, code, message, details }`; on 401 → `window.location.href = "/dashboard/login?next=" + current path`.
- `authApi.login/logout/me/changePassword`.
- `proxy.ts` (Next 16): matcher `/dashboard/:path*`; no `token` cookie and not login → redirect to `/dashboard/login?next=`; has cookie and on login → `/dashboard`. (Cookie is set for `.domain`, so it is visible here in production; in local dev both run on localhost.)
- `useMe()` = `useQuery(["me"], authApi.me)`.
- `applyServerErrors(form, err)` maps `err.details.fieldErrors` to `form.setError`.

## Tasks
- [ ] **1.** admin-api + auth api.
- [ ] **2.** Query client + providers (QueryClientProvider, Toaster).
- [ ] **3.** proxy.ts.
- [ ] **4.** useMe + applyServerErrors.

## Acceptance
- Visiting `/dashboard` logged out redirects to login and returns to the original page after login.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
