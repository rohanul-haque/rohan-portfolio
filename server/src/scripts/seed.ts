import bcrypt from "bcrypt";
import { z } from "zod";
import { connectDb, disconnectDb } from "@/config/db";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { Admin } from "@/models/Admin";

const BCRYPT_COST = 12;
const DEFAULT_ADMIN_NAME = "Rohanul Haque Rohan";

const adminCredentials = z.object({
  email: z.string().email(),
  password: z.string().min(12, "ADMIN_PASSWORD must be at least 12 characters"),
});

/** Creates the admin, or updates its password hash if the email already exists. */
export async function seedAdmin(email: string, password: string): Promise<void> {
  const creds = adminCredentials.parse({ email, password });
  const passwordHash = await bcrypt.hash(creds.password, BCRYPT_COST);
  await Admin.updateOne(
    { email: creds.email.toLowerCase() },
    {
      $set: { passwordHash, passwordChangedAt: new Date(), failedLoginCount: 0 },
      $unset: { lockUntil: "" },
      $setOnInsert: { name: DEFAULT_ADMIN_NAME },
    },
    { upsert: true },
  );
}

async function main(): Promise<void> {
  await connectDb();
  await seedAdmin(env.ADMIN_EMAIL, env.ADMIN_PASSWORD);
  logger.info(`Admin ready: ${env.ADMIN_EMAIL.toLowerCase()}`);
  // Content seeding (--content) is added by BE-20.
  await disconnectDb();
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch((err: unknown) => {
    logger.error({ message: err instanceof Error ? err.message : String(err) }, "Seed failed");
    process.exit(1);
  });
}
