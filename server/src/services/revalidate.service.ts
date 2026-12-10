import { env } from "@/config/env";
import { logger } from "@/config/logger";

/** Fire-and-forget: callers use `void revalidate([...])`. Never throws. */
export async function revalidate(tags: string[]): Promise<void> {
  if (!env.NEXT_REVALIDATE_URL || tags.length === 0) return;
  try {
    const res = await fetch(env.NEXT_REVALIDATE_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-revalidate-secret": env.REVALIDATE_SECRET,
      },
      body: JSON.stringify({ tags }),
    });
    if (!res.ok) logger.warn({ status: res.status, tags }, "revalidate failed");
  } catch (e) {
    logger.warn({ e, tags }, "revalidate failed");
  }
}
