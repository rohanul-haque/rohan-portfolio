import { randomBytes, randomInt } from "node:crypto";
import { trusted } from "mongoose";
import slugify from "slugify";

type SlugModel = {
  exists(filter: Record<string, unknown>): PromiseLike<unknown>;
};

export function baseSlug(text: string): string {
  const slug = slugify(text, { lower: true, strict: true, trim: true }).slice(
    0,
    80,
  );
  return slug || `item-${randomBytes(3).toString("hex")}`;
}

export async function uniqueSlug(
  model: SlugModel,
  text: string,
  excludeId?: string,
): Promise<string> {
  const base = baseSlug(text);
  let candidate = base;
  for (let n = 2; ; n++) {
    const filter: Record<string, unknown> = { slug: candidate };
    if (excludeId) filter._id = trusted({ $ne: excludeId });
    if (!(await model.exists(filter))) return candidate;
    candidate = `${base}-${n}`;
  }
}

/**
 * Article slug: readable words plus a 10-digit number (`my-post-4829105736`). The number keeps links unique and hard to
 * guess, and a title without Latin letters (e.g. Bangla) still gets a clean `post-…` slug.
 */
export async function numberedSlug(model: SlugModel, text: string, excludeId?: string): Promise<string> {
  const words = baseSlug(text).replace(/^item-[0-9a-f]{6}$/, "post").slice(0, 78).replace(/-+$/, "");
  for (;;) {
    const candidate = `${words}-${randomInt(1_000_000_000, 10_000_000_000)}`;
    const filter: Record<string, unknown> = { slug: candidate };
    if (excludeId) filter._id = trusted({ $ne: excludeId });
    if (!(await model.exists(filter))) return candidate;
  }
}
