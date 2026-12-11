# BE-14 — Projects (case studies)

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-07
**Reference:** `reference/stitch/admin-projects.html` + `admin-projects-modal.html` · `projects.html` · `project-detail.html`

## Goal
Projects with case-study content, featured flag, draft/published status, admin ordering, public list with filters and detail with related projects.

## Files
- `shared/src/schemas/project.ts`
- `server/src/models/Project.ts`
- `server/src/services/project.service.ts`
- `server/src/controllers/project.controller.ts`
- `server/src/routes/admin/projects.routes.ts`
- `server/src/routes/public.routes.ts`

## Spec
```ts
Project { title (3–80), slug (unique), category: "fullstack"|"frontend"|"backend", summary (20–200),
          role?, duration?, techStack: string[] (1–12), liveUrl?, repoUrl?,
          coverImage?: MediaRef, gallery: MediaRef[] (≤8),
          problem?: string (≤1500), solution?: string (≤1500), features: string[] (≤12),
          featured: boolean, status: "draft"|"published", publishedAt?: Date, order: number, seo?: SeoFields }
```
Indexes: `slug` unique · `{status, category, order}` · `{status, featured, publishedAt:-1}` · text `{title, summary, techStack}`.
Schemas: `projectCreateSchema` (+ refine: publishing requires `coverImage`), `projectUpdateSchema = partial`, `projectPublicQuery = pagination.extend({ category?, sort: "order"|"newest"|"featured", featured? })`, `projectAdminQuery = pagination.extend({ status: "all"|"published"|"draft"|"featured" })`.
| Method | Path | Notes |
|---|---|---|
| GET | `/public/projects` | published only; card fields; tag `projects` |
| GET | `/public/projects/:slug` | full + `related` (3, same category, fill with others); 404 if draft; tag `project:<slug>` |
| GET | `/public/projects/slugs` | `{ slug, updatedAt }[]` for sitemap |
| GET | `/admin/projects` | + `meta.counts {all, published, featured, draft}` |
| GET/POST | `/admin/projects`, GET/PUT/DELETE `/admin/projects/:id` | slug auto from title (editable); `publishedAt` set on first publish; delete destroys media |
| PATCH | `/admin/projects/reorder` | |
Revalidate `projects`, `project:<slug>` (old + new slug on change), `home`.

## Tasks
- [x] **1.** Schemas in shared.
- [x] **2.** Model + indexes.
- [x] **3.** Admin service: CRUD, counts, reorder, slug, media cleanup, revalidate.
- [x] **4.** Public service: list (search/category/sort/pagination), detail + related, slugs.
- [x] **5.** Controllers + routes.
- [x] **6.** Tests: draft hidden publicly; publish without cover → 400; duplicate title → `-2` slug; counts correct.

## Acceptance
- All tests pass; `/public/projects?category=frontend&sort=newest&page=2` works.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
