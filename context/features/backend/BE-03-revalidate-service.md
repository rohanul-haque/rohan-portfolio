# BE-03 — On-demand revalidation service

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-02
**Reference:** `architecture.md` §2 · `reference/original-server-README.md` §4.4

## Goal
One function every admin write calls to refresh the Next.js cache tags.

## Files
- `server/src/services/revalidate.service.ts`

## Spec
```ts
export async function revalidate(tags: string[]) {
  if (!env.NEXT_REVALIDATE_URL) return;
  await fetch(env.NEXT_REVALIDATE_URL, { method: "POST",
    headers: { "content-type": "application/json", "x-revalidate-secret": env.REVALIDATE_SECRET },
    body: JSON.stringify({ tags }) }).catch((e) => logger.warn({ e, tags }, "revalidate failed"));
}
```
Tag constants exported from `shared/src/constants.ts` as `CACHE_TAGS` (`settings, home, hero, counters, about, skills, timeline, team, projects, posts, videos`) + helpers `projectTag(slug)`, `postTag(slug)`.
Callers don't `await` it in the response path (`void revalidate([...])`).

## Tasks
- [x] **1.** Add `CACHE_TAGS` + tag helpers to shared constants.
- [x] **2.** Write the service.
- [x] **3.** Unit test with mocked `fetch` (sends secret header, swallows errors).

## Acceptance
- A failing Next endpoint never makes an admin request fail.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
