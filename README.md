# Rohan Portfolio — AI Agent Environment

Copy everything here to the **root** of the repo.

```
AGENT.md                     ← entry point for the AI agent (read every session)
CLAUDE.md                    ← makes Claude Code auto-load AGENT.md
context/
├─ ai-workflow-rules.md      ← how the agent works step by step
├─ project-overview.md       ← scope, pages, dashboard, phases, decisions
├─ architecture.md           ← system, folders, API conventions, data models list
├─ code-standards.md         ← coding rules
├─ ui-context.md             ← neobrutalism.dev + design system + component map
├─ seo.md                    ← SEO plan for "Rohanul Haque Rohan"
├─ screen-inventory.md       ← Stitch screen → route map + gaps resolved
├─ progress-tracker.md       ← status of all 75 features
├─ features/
│  ├─ README.md              ← index + build order
│  ├─ design-system/         ← DS-01…04
│  ├─ backend/               ← BE-01…21 (one resource/concern per file)
│  ├─ frontend-site/         ← FS-01…26 (one layout piece/section/page per file)
│  ├─ frontend-dashboard/    ← FD-01…22 (one screen/dialog per file)
│  └─ ops/                   ← OPS-01…02 deployment + SEO launch
└─ reference/                ← original READMEs, design prompts, design-system md,
                                Stitch HTML (images replaced by placeholders to keep files small)
```

## How to use in VS Code with Claude
```
Read AGENT.md. Implement context/features/backend/BE-01-monorepo-and-server-bootstrap.md exactly.
```
Then go down the build order in `context/features/README.md`. After each feature: test, commit, confirm the tracker was updated.

## Run locally
`client/` and `server/` are two separate apps (no root `package.json`). Each app has its own copy of the shared Zod schemas and constants in `src/shared`, so client and server can be deployed separately. Change both copies together.
```bash
cd server && npm install && npm run dev   # API on PORT from server/.env
cd client && npm install && npm run dev   # http://localhost:3000 (NEXT_PUBLIC_API_URL must use the same port)
```
