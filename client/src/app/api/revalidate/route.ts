import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getServerEnv } from "@/lib/env";

const bodySchema = z.object({
  tags: z.array(z.string().trim().min(1).max(256)).min(1).max(50),
});

function secretMatches(given: string | null, expected: string): boolean {
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Called by the API after every dashboard write: `POST` with `x-revalidate-secret` and `{ tags: string[] }`. */
export async function POST(request: NextRequest) {
  if (
    !secretMatches(
      request.headers.get("x-revalidate-secret"),
      getServerEnv().REVALIDATE_SECRET,
    )
  ) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { ok: false, error: "Body must be { tags: string[] }" },
      { status: 400 },
    );
  }

  const tags = [...new Set(body.data.tags)];
  // expire: 0 → the very next visit gets fresh data (a dashboard edit must show up at once, not one request late).
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return NextResponse.json({ ok: true, tags });
}
