# FS-01 — Public data layer + revalidate route

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** DS-01, BE-18
**Reference:** `architecture.md` §2 · `reference/original-client-README.md` §4

## Goal
Typed server-side fetchers with cache tags, and the `/api/revalidate` route the server calls after admin writes.

## Files
- `client/src/lib/api.ts`
- `client/src/app/api/revalidate/route.ts`
- `client/src/types/api.ts`

## Spec
```ts
// lib/api.ts (server-only: import "server-only")
async function api<T>(path: string, tags: string[], revalidate = 3600): Promise<T> {
  const res = await fetch(`${env.NEXT_PUBLIC_API_URL}/public${path}`, { next: { tags, revalidate } });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return (await res.json()).data as T;
}
export const getSettings = () => api<Settings>("/settings", ["settings"]);
export const getHome = () => api<HomeData>("/home", ["home","settings"]);
export const getAbout = () => api<AboutData>("/about", ["about","timeline","team","skills","settings"]);
export const getProjects = (qs: string) => api<Paginated<ProjectCard>>(`/projects?${qs}`, ["projects"]);
export const getProject = (slug: string) => api<ProjectDetail>(`/projects/${slug}`, ["projects", `project:${slug}`]);
export const getPosts / getPost / getVideos / getProjectSlugs / getPostSlugs  // same pattern
```
Use `React.cache` around `getSettings` so layout + metadata share one call. Types come from `@rohan/shared` inferred schemas where possible.
`app/api/revalidate/route.ts`: check `x-revalidate-secret`, body `{ tags: string[] }` (Zod), call `revalidateTag(tag, "max")` for each (verify signature for installed Next 16), return `{ ok, tags }`.

## Tasks
- [x] **1.** Write `types/api.ts` (Paginated, envelope) re-exporting shared types.
- [x] **2.** Write `lib/api.ts` fetchers.
- [x] **3.** Write the revalidate route + manual test with curl.

## Acceptance
- Calling the revalidate route with the right secret refreshes a page on next request; wrong secret → 401.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
