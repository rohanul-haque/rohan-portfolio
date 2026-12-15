# OPS-01 — Deployment + CI

**Layer:** Ops · **Phase:** 1 · **Depends on:** FS-26, FD-22, BE-20
**Reference:** `architecture.md` §1, §8 · `reference/original-root-README.md` §7

## Goal
Client on Vercel, server on Render/Railway/VPS, MongoDB Atlas, Cloudinary, Resend, custom domain with `api.` subdomain, GitHub Actions CI.

## Files
- `.github/workflows/ci.yml`
- `server/.env.example`
- `client/.env.example`

## Spec
- CI on push/PR: `npm ci` → `npm run lint` → `npm run typecheck` → `npm run test -w server` → `npm run build -w client`.
- Server: root dir `server`, build `npm run build`, start `npm start`, health check `/api/v1/health`, env from `architecture.md` §8 (`NODE_ENV=production`, `COOKIE_DOMAIN=.<domain>`, `CLIENT_URL=https://<domain>`, `NEXT_REVALIDATE_URL=https://<domain>/api/revalidate`).
- Client: Vercel root `client`, env `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL=https://api.<domain>/api/v1`, `REVALIDATE_SECRET`, verification codes.
- Atlas network access for the server; run `npm run seed -w server` once (admin) and optionally `-- --content`.
- Uptime monitor on the health URL. Render free tier sleeps — use a paid instance or VPS for a fast contact form.

## Tasks
- [ ] **1.** Write CI workflow.
- [ ] **2.** Deploy server + set env + seed admin.
- [ ] **3.** Deploy client on Vercel + env.
- [ ] **4.** DNS: domain → Vercel, `api.` → server; HTTPS both.
- [ ] **5.** Smoke test: login cookie works across subdomains, create/edit/delete each content type, upload image, contact + reply, toggle a section, revalidation works.

## Acceptance
- Production site and dashboard work end to end; CI green.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
