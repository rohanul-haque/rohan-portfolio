import { z } from "zod";

const publicSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_API_URL: z.url(),
});

// Literal property access is required so Next.js can inline NEXT_PUBLIC_* into the client bundle.
export const publicEnv = publicSchema.parse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

const serverSchema = z.object({ REVALIDATE_SECRET: z.string().min(8) });

/** Server-only. Fails (throws) if called in the browser, where the variable does not exist. */
export function getServerEnv() {
  return serverSchema.parse({ REVALIDATE_SECRET: process.env.REVALIDATE_SECRET });
}
