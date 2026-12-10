# BE-20 — Seed default content from the Stitch screens

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-18
**Reference:** All `reference/stitch/*.html` sample text · `context/screen-inventory.md`

## Goal
`npm run seed -w server -- --content` fills the database with the sample content from the Stitch screens so the site looks like the designs on day one.

## Files
- `server/src/scripts/seed.ts`
- `server/src/scripts/seed-data/*.ts`

## Spec
Seed: settings (title, brand, socials placeholders, footer text, contact info), hero (Hello, I'm / name / intro / CTAs / marquee React…Git), counters (3+ Years, 40+ Projects, 25+ Happy Clients, 120+ Blog Posts), about (2 paragraphs), skills (React.js, Next.js 15, TypeScript, Tailwind CSS, Node.js, Express.js, MongoDB, Redux Toolkit), 4 timeline entries, 12 projects (DhakaMart … FormCraft) with problem/solution/features for DhakaMart, 4 team members, 14 posts (incl. 2 Bangla) with short HTML bodies, 12 videos (YouTube links can be placeholders), 4 messages. Images: leave `coverImage` empty (cards fall back) except hero/about portraits which can be uploaded later in the dashboard. `--reset` drops content collections first; never touches Admin.

## Tasks
- [ ] **1.** Create seed-data modules per collection from the Stitch text.
- [ ] **2.** Add `--content` and `--reset` flags to `seed.ts`.
- [ ] **3.** Make it idempotent (upsert by slug/title).

## Acceptance
- After seeding, every public page shows data matching the Stitch screens (minus images).

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
