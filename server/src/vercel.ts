import { waitUntil } from "@vercel/functions";
import type { IncomingMessage, ServerResponse } from "node:http";
import { app } from "@/app";
import { connectDb } from "@/config/db";
import { logger } from "@/config/logger";
import { ensureAbout } from "@/services/about.service";
import { ensureHero } from "@/services/hero.service";
import { ensureMarquee } from "@/services/marquee.service";
import { ensureSettings } from "@/services/settings.service";
import { settleBackground } from "@/utils/background";

/**
 * Vercel entry (bundled into `dist/vercel.js` by `npm run build:vercel`). The Express app is the same one `server.ts`
 * runs locally; here nothing listens on a port and nothing runs on a timer. The database connection and the default
 * documents are prepared once per warm instance and reused by every request after it.
 */
let ready: Promise<void> | null = null;
function prepare(): Promise<void> {
  ready ??= (async () => {
    await connectDb();
    await ensureSettings();
    await ensureHero();
    await ensureMarquee();
    await ensureAbout();
  })().catch((err: unknown) => {
    ready = null; // try again on the next request instead of caching the failure
    throw err;
  });
  return ready;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    await prepare();
  } catch (err) {
    logger.error(err, "Could not prepare the API");
    res.statusCode = 503;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ success: false, error: { code: "UNAVAILABLE", message: "The API is starting up. Try again in a moment." } }));
    return;
  }
  // Revalidation, media clean-up and notification mail run after the response; keep the instance alive until they finish.
  res.once("close", () => waitUntil(settleBackground()));
  app(req, res);
}
