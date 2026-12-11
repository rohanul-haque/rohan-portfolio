import { randomBytes } from "node:crypto";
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
