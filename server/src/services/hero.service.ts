import { toPublicDoc } from "@/utils/publicDoc";
import { CACHE_TAGS, type HeroUpdateInput } from "@/shared";
import { Hero } from "@/models/Hero";
import { destroyMedia } from "@/services/media.service";
import { revalidate } from "@/services/revalidate.service";

const KEY = { key: "global" } as const;

export const DEFAULT_HERO = {
  greeting: "Hello, I'm",
  name: "Rohanul Haque Rohan",
  nameBn: "রোহানুল হক রোহান",
  roles: ["MERN Stack Developer", "Next.js Engineer", "Backend Developer"],
  intro:
    "I engineer fast, scalable full-stack web applications from Dhaka, Bangladesh — turning complex product ideas into crisp React, Next.js, Node.js, and MongoDB experiences.",
  primaryCta: { label: "Download CV", href: "#cv" },
  secondaryCta: { label: "Contact Me", href: "#contact" },
  image: null,
  floatCards: [
    { icon: "🟢", text: "Available for new projects", visible: true },
    { icon: "💼", text: "Experience since 2023", visible: true },
    { icon: "⏱️", text: "Replies within 24 hours", visible: true },
  ],
};

/** Creates the singleton with defaults if missing. Called at boot and before every read. */
export async function ensureHero(): Promise<void> {
  await Hero.updateOne(KEY, { $setOnInsert: DEFAULT_HERO }, { upsert: true });
}

export async function getHero() {
  await ensureHero();
  const doc = await Hero.findOne(KEY).select("-__v").lean();
  if (!doc) throw new Error("Hero singleton missing");
  // `techMarquee` moved to the Marquee document; older databases may still carry it on the hero.
  delete (doc as Record<string, unknown>).techMarquee;
  return doc;
}

export async function updateHero(input: HeroUpdateInput) {
  const before = await getHero();
  const { image, ...rest } = input;

  const set: Record<string, unknown> = { ...rest };
  if (image !== undefined) set.image = image; // undefined = keep, null = remove
  const unset = input.nameBn === undefined ? { nameBn: "" } : {};

  const after = await Hero.findOneAndUpdate(KEY, { $set: set, $unset: unset }, { new: true, runValidators: true })
    .select("-__v")
    .lean();
  if (!after) throw new Error("Hero singleton missing");

  if (image !== undefined && before.image?.publicId && before.image.publicId !== after.image?.publicId) {
    void destroyMedia(before.image.publicId);
  }
  void revalidate([CACHE_TAGS.hero, CACHE_TAGS.home]);
  return after;
}

export async function getPublicHero() {
  return toPublicDoc(await getHero());
}
