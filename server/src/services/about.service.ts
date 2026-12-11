import { toPublicDoc } from "@/utils/publicDoc";
import { CACHE_TAGS, type AboutUpdateInput } from "@rohan/shared";
import { About } from "@/models/About";
import { destroyMedia } from "@/services/media.service";
import { revalidate } from "@/services/revalidate.service";

const KEY = { key: "global" } as const;

export const DEFAULT_ABOUT = {
  heading: "About Me",
  paragraphs: [
    "I'm a MERN Stack Developer based in Dhaka with over 3 years of hands-on experience building full-stack SaaS dashboards, e-commerce marketplaces, and developer tools.",
    "Outside client work, I write technical deep-dives in English and Bangla on Next.js, MongoDB indexing, and system architecture across LinkedIn, Facebook, and my personal blog.",
  ],
  image: null,
  cv: null,
  seeWorkHref: "#projects",
};

/** Creates the singleton with defaults if missing. Called at boot and before every read. */
export async function ensureAbout(): Promise<void> {
  await About.updateOne(KEY, { $setOnInsert: DEFAULT_ABOUT }, { upsert: true });
}

export async function getAbout() {
  await ensureAbout();
  const doc = await About.findOne(KEY).select("-__v").lean();
  if (!doc) throw new Error("About singleton missing");
  return doc;
}

export async function updateAbout(input: AboutUpdateInput) {
  const before = await getAbout();
  const { image, cv, ...rest } = input;

  const set: Record<string, unknown> = { ...rest };
  if (image !== undefined) set.image = image; // undefined = keep, null = remove
  if (cv !== undefined) set.cv = cv;

  const after = await About.findOneAndUpdate(KEY, { $set: set }, { new: true, runValidators: true }).select("-__v").lean();
  if (!after) throw new Error("About singleton missing");

  if (image !== undefined && before.image?.publicId && before.image.publicId !== after.image?.publicId) {
    void destroyMedia(before.image.publicId);
  }
  if (cv !== undefined && before.cv?.publicId && before.cv.publicId !== after.cv?.publicId) {
    void destroyMedia(before.cv.publicId);
  }
  void revalidate([CACHE_TAGS.about, CACHE_TAGS.home]);
  return after;
}

export async function getPublicAbout() {
  return toPublicDoc(await getAbout());
}
