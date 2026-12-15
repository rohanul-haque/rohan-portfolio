import { app } from "@/app";
import { connectDb, registerShutdown } from "@/config/db";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { ensureAbout } from "@/services/about.service";
import { ensureHero } from "@/services/hero.service";
import { ensureMarquee } from "@/services/marquee.service";
import { ensureSettings } from "@/services/settings.service";
import { refreshStats } from "@/services/video.service";

const SIX_HOURS = 6 * 60 * 60 * 1000;

async function main(): Promise<void> {
  await connectDb();
  await ensureSettings();
  await ensureHero();
  await ensureMarquee();
  await ensureAbout();
  const server = app.listen(env.PORT, () => {
    logger.info(`API listening on http://localhost:${env.PORT}/api/v1`);
  });
  // Video views live on the platforms, so they are re-read from the links every few hours (and once shortly after start-up).
  if (env.NODE_ENV !== "test") {
    const refresh = () => void refreshStats().catch((err: unknown) => logger.warn({ message: err instanceof Error ? err.message : String(err) }, "video view refresh failed"));
    setTimeout(refresh, 60_000).unref();
    setInterval(refresh, SIX_HOURS).unref();
  }
  registerShutdown(
    () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  );
}

main().catch((err: unknown) => {
  logger.error(err, "Failed to start server");
  process.exit(1);
});
