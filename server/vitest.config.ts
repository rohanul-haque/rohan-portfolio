import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    environment: "node",
    // bcrypt (cost 12) is slow when test files run in parallel.
    testTimeout: 20_000,
    include: ["src/**/*.test.ts"],
    env: {
      NODE_ENV: "test",
      CLIENT_URL: "http://localhost:3000",
      MONGODB_URI: "mongodb://127.0.0.1:27017/test",
      JWT_SECRET: "test-secret-test-secret-test-secret-123",
      ADMIN_EMAIL: "a@example.com",
      ADMIN_PASSWORD: "password123",
      CONTACT_TO_EMAIL: "a@example.com",
      IP_HASH_SALT: "saltsalt",
      NEXT_REVALIDATE_URL: "http://localhost:3000/api/revalidate",
      REVALIDATE_SECRET: "secretsecret",
    },
  },
});
