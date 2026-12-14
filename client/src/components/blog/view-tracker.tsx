"use client";

import { useEffect } from "react";
import { publicEnv } from "@/lib/env";

/** Counts one view when the article opens. The API dedupes per visitor per day with a cookie. */
export function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/public/posts/${encodeURIComponent(slug)}/view`, {
      method: "POST",
      credentials: "include",
      signal: controller.signal,
    }).catch(() => {
      // A missed view is not worth surfacing.
    });
    return () => controller.abort();
  }, [slug]);

  return null;
}
