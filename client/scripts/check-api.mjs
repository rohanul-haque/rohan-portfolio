// Runs before `next build`. The public pages are prerendered with data from the API, so the build needs the API to
// be reachable. Without this check a down API shows up as a confusing "uncached or runtime data ... Suspense" error.
import { existsSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local"); // same file `next build` reads; real env vars win

const api = process.env.NEXT_PUBLIC_API_URL;
if (!api) {
  console.error("\n✖ NEXT_PUBLIC_API_URL is not set. Set it (client/.env.local, or the host's environment variables) and build again.\n");
  process.exit(1);
}

const url = `${api.replace(/\/$/, "")}/public/settings`;
try {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  console.log(`✓ API reachable (${url})`);
} catch (error) {
  console.error(`
✖ The API is not reachable at ${url}
  (${error instanceof Error ? error.message : String(error)})

  \`next build\` prerenders the public pages with data from the API, so the API must be running and
  NEXT_PUBLIC_API_URL must point to it while building:
    - locally: start it first  (cd server && npm run dev), then build again
    - on a host: deploy the server first, then set NEXT_PUBLIC_API_URL to its public URL and redeploy the client
`);
  process.exit(1);
}
