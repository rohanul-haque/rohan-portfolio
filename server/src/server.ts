import { app } from "@/app";
import { connectDb, registerShutdown } from "@/config/db";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { ensureAbout } from "@/services/about.service";
import { ensureHero } from "@/services/hero.service";
import { ensureSettings } from "@/services/settings.service";

async function main(): Promise<void> {
  await connectDb();
  await ensureSettings();
  await ensureHero();
  await ensureAbout();
  const server = app.listen(env.PORT, () => {
    logger.info(`API listening on http://localhost:${env.PORT}/api/v1`);
  });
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
