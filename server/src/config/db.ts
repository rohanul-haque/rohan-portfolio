import mongoose from "mongoose";
import { env } from "@/config/env";
import { logger } from "@/config/logger";

mongoose.set("strictQuery", true);
mongoose.set("sanitizeFilter", true);

export async function connectDb(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI);
  logger.info("MongoDB connected");
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect();
}

export function registerShutdown(close: () => Promise<void>): void {
  const shutdown = (signal: string): void => {
    logger.info(`${signal} received, shutting down`);
    close()
      .then(() => disconnectDb())
      .then(() => process.exit(0))
      .catch((err: unknown) => {
        logger.error(err, "Error during shutdown");
        process.exit(1);
      });
  };
  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}
