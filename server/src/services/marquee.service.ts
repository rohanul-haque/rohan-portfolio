import { CACHE_TAGS, type MarqueeUpdateInput } from "@/shared";
import { Hero } from "@/models/Hero";
import { Marquee } from "@/models/Marquee";
import { revalidate } from "@/services/revalidate.service";

const KEY = { key: "global" } as const;

export const DEFAULT_MARQUEE = {
  items: ["React", "Next.js", "Node.js", "Express", "MongoDB", "TypeScript", "Tailwind CSS", "Git"],
  speed: 3,
  direction: "left" as const,
  pauseOnHover: false,
  separator: "✱",
  isVisible: true,
};

/**
 * Creates the singleton if missing. The word list used to live on the Hero document (`techMarquee`); on first
 * creation it is carried over from there so nothing the owner already entered is lost.
 */
export async function ensureMarquee(): Promise<void> {
  if (await Marquee.exists(KEY)) return;
  const legacy = (await Hero.collection.findOne(KEY, { projection: { techMarquee: 1 } })) as { techMarquee?: unknown } | null;
  const items = Array.isArray(legacy?.techMarquee) ? legacy.techMarquee.filter((i): i is string => typeof i === "string") : DEFAULT_MARQUEE.items;
  await Marquee.updateOne(KEY, { $setOnInsert: { ...DEFAULT_MARQUEE, items } }, { upsert: true });
  // The list now lives here; drop the old copy so it cannot drift.
  await Hero.collection.updateOne(KEY, { $unset: { techMarquee: "" } });
}

export async function getMarquee() {
  await ensureMarquee();
  const doc = await Marquee.findOne(KEY).select("-__v").lean();
  if (!doc) throw new Error("Marquee singleton missing");
  return doc;
}

export async function updateMarquee(input: MarqueeUpdateInput) {
  await ensureMarquee();
  const after = await Marquee.findOneAndUpdate(KEY, { $set: input }, { new: true, runValidators: true }).select("-__v").lean();
  if (!after) throw new Error("Marquee singleton missing");
  void revalidate([CACHE_TAGS.marquee, CACHE_TAGS.home]);
  return after;
}

/** What the home page needs, or `null` when the strip is switched off or has no words. */
export async function getPublicMarquee() {
  const { items, speed, direction, pauseOnHover, separator, isVisible } = await getMarquee();
  return isVisible && items.length > 0 ? { items, speed, direction, pauseOnHover, separator } : null;
}
