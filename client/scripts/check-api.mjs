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
const ATTEMPTS = 4;
// A sleeping free-tier host (e.g. Render) needs up to about a minute to wake on the first request, so wait and retry.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let failure = "";
for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
    if (res.ok) {
      console.log(`✓ API reachable (${url})`);
      process.exit(0);
    }
    failure = `HTTP ${res.status}`;
    if (res.status === 404) break; // wrong path: waiting will not help
  } catch (error) {
    failure = error instanceof Error ? error.message : String(error);
  }
  if (attempt < ATTEMPTS) {
    console.log(`… API not ready (${failure}); retrying (${attempt}/${ATTEMPTS - 1})`);
    await sleep(10_000);
  }
}

const hint404 = failure === "HTTP 404"
  ? `\n  The server answered but has no such path. NEXT_PUBLIC_API_URL must end with /api/v1\n  (e.g. https://your-backend.example.com/api/v1), with no trailing slash.\n`
  : "";
console.error(`
✖ The API is not reachable at ${url}
  (${failure})
${hint404}
  \`next build\` prerenders the public pages with data from the API, so the API must be running and
  NEXT_PUBLIC_API_URL must point to it while building:
    - locally: start it first  (cd server && npm run dev), then build again
    - on a host: deploy the server first, then set NEXT_PUBLIC_API_URL to its public URL and redeploy the client
`);
process.exit(1);
