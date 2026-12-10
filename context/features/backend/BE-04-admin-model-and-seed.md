# BE-04 — Admin model + first-admin seed script

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-02
**Reference:** `reference/original-server-README.md` §3.1, §5

## Goal
An `Admin` collection and a seed command that creates/updates the single admin from env.

## Files
- `server/src/models/Admin.ts`
- `server/src/scripts/seed.ts`

## Spec
```ts
Admin { name: string; email: string (unique, lowercase); passwordHash: string (select:false);
        avatar?: MediaRef; lastLoginAt?: Date; failedLoginCount: number (0); lockUntil?: Date; passwordChangedAt?: Date }
```
`toJSON` removes `passwordHash`, `__v`. `seed.ts` (admin part): read `ADMIN_EMAIL`, `ADMIN_PASSWORD` (min 12 chars), `bcrypt.hash(pw, 12)`, upsert by email. Content seeding is added later by BE-20 in the same script behind a `--content` flag.

## Tasks
- [ ] **1.** Create the model.
- [ ] **2.** Create `seed.ts` admin upsert; script `"seed": "tsx src/scripts/seed.ts"`.
- [ ] **3.** Test: seeding twice keeps one admin and updates the hash.

## Acceptance
- `npm run seed -w server` creates the admin; password is never stored in plain text.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
