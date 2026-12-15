import { publicEnv } from "@/lib/env";

/**
 * Where browser code sends API calls: this site's own `/api/v1`, which `next.config.ts` forwards to the real API.
 * The browser then only ever talks to one origin, so the login cookie is first-party and CORS never comes into play
 * (no custom domain needed). Server code does not use this; it calls `NEXT_PUBLIC_API_URL` directly (see `lib/api.ts`).
 */
export function browserApiUrl(): string {
  return typeof window === "undefined" ? publicEnv.NEXT_PUBLIC_API_URL : "/api/v1";
}
