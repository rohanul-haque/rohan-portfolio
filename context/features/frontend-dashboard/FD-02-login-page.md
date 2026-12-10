# FD-02 — Login page

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-01
**Reference:** `reference/stitch/admin-login.html` · design prompt 10

## Goal
Centred card on dotted background: RHR logo block, "Dashboard Login", subtitle, error alert, Email, Password with show/hide, Login button with spinner, "Private area — Rohanul Haque Rohan".

## Files
- `client/src/app/dashboard/login/page.tsx`
- `client/src/components/dashboard/login-form.tsx`

## Spec
RHF + `zodResolver(loginSchema)`; library `card/form/field/input/button/alert/spinner`; eye icon `Button` toggles input type (`aria-label`). 401 → Alert "Invalid email or password"; 423 → "Too many attempts. Try again in 15 minutes."; 429 → rate-limit text. Success → `router.replace(next ?? "/dashboard")` + invalidate `["me"]`. Metadata `robots: noindex`.

## Tasks
- [ ] **1.** Build LoginForm with all states.
- [ ] **2.** Build page + metadata.
- [ ] **3.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- Matches the Stitch login screen including the error state.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
