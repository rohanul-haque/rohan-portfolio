/**
 * Work that is started "fire and forget" after a response (cache revalidation, Cloudinary clean-up, notification mail).
 * On a long-running server it simply runs. On Vercel the function is frozen once the response is sent, so the serverless
 * entry (`src/vercel.ts`) waits for everything registered here before letting the invocation end.
 */
const pending = new Set<Promise<unknown>>();

export function track<T>(work: Promise<T>): Promise<T> {
  pending.add(work);
  const done = () => void pending.delete(work);
  work.then(done, done);
  return work;
}

/** Resolves once nothing is pending, including work that was started while waiting. */
export async function settleBackground(): Promise<void> {
  while (pending.size > 0) await Promise.allSettled([...pending]);
}
