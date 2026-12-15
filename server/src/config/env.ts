import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";

// Load server/.env (if present) before validating. Real env vars take precedence; tests stay hermetic.
const envFile = fileURLToPath(new URL("../../.env", import.meta.url));
if (process.env.NODE_ENV !== "test" && existsSync(envFile)) process.loadEnvFile(envFile);

const optionalInDev = (schema: z.ZodString) =>
  process.env.NODE_ENV === "production" ? schema.min(1) : schema.optional();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.string().url(),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_EXPIRES_IN: z.string().min(1).default("7d"),
  COOKIE_DOMAIN: z
    .string()
    .regex(/^(\.?[a-z0-9-]+(\.[a-z0-9-]+)*)?$/i, "COOKIE_DOMAIN must be a bare domain like .example.com (no http://, no port); leave empty locally")
    .optional(),
  ADMIN_EMAIL: z.string().email(),
  ADMIN_PASSWORD: z.string().min(8),
  CLOUDINARY_CLOUD_NAME: optionalInDev(z.string()),
  CLOUDINARY_API_KEY: optionalInDev(z.string()),
  CLOUDINARY_API_SECRET: optionalInDev(z.string()),
  // Gmail SMTP through Nodemailer. GMAIL_APP_PASSWORD is a 16-character Google App Password, not the account password.
  GMAIL_USER: optionalInDev(z.string().email()),
  GMAIL_APP_PASSWORD: optionalInDev(z.string()),
  // Display name shown to recipients; the address itself is always GMAIL_USER (Gmail rewrites any other sender).
  MAIL_FROM_NAME: z.string().min(1).default("Rohanul Haque Rohan"),
  CONTACT_TO_EMAIL: z.string().email(),
  // Shared secret for scheduled jobs (Vercel Cron sends it as `Authorization: Bearer <CRON_SECRET>`).
  // How many reverse proxies sit in front of the API (Render's load balancer = 1). Behind the client's /api/v1
  // rewrite on Vercel there are 2 (Vercel, then Render), so the visitor's real IP is read one hop further out.
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(1),
  CRON_SECRET: z.string().min(16).optional(),
  IP_HASH_SALT: z.string().min(8),
  NEXT_REVALIDATE_URL: z.string().url(),
  REVALIDATE_SECRET: z.string().min(8),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const lines = result.error.issues.map(
      (i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`,
    );
    console.error(`Invalid environment variables:\n${lines.join("\n")}`);
    process.exit(1);
  }
  return result.data;
}

export const env = loadEnv();
