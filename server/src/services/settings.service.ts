import {
  CACHE_TAGS,
  type ContactSettingsUpdateInput,
  type SectionVisibilityInput,
  type SettingsUpdateInput,
} from "@/shared";
import { buildDefaultSettings } from "@/config/defaultSettings";
import { trusted } from "mongoose";
import { SiteSettings } from "@/models/SiteSettings";
import { destroyMedia } from "@/services/media.service";
import { revalidate } from "@/services/revalidate.service";

const KEY = { key: "global" } as const;
const SETTINGS_TAGS = [CACHE_TAGS.settings, CACHE_TAGS.home];

type MediaLike = { publicId: string } | null | undefined;

/** Creates the singleton if missing. Called at boot, and defensively before every read. */
export async function ensureSettings(): Promise<void> {
  await SiteSettings.updateOne(KEY, { $setOnInsert: buildDefaultSettings() }, { upsert: true });
  // Section flags added after a database was created default to "visible" (idempotent: only fills a missing flag).
  await SiteSettings.updateOne({ ...KEY, "sections.stats": trusted({ $exists: false }) }, { $set: { "sections.stats": true } });
}

async function loadSettings() {
  await ensureSettings();
  const doc = await SiteSettings.findOne(KEY).select("-__v").lean();
  if (!doc) throw new Error("SiteSettings singleton missing");
  return doc;
}

export const getAdminSettings = loadSettings;

/** Everything except internal fields (_id, __v, key, timestamps). */
export async function getPublicSettings() {
  const { _id, key, createdAt, updatedAt, ...rest } = await loadSettings();
  void _id; void key; void createdAt; void updatedAt;
  return rest;
}

function removeReplacedMedia(before: MediaLike, after: MediaLike): void {
  if (before?.publicId && before.publicId !== after?.publicId) void destroyMedia(before.publicId);
}

export async function updateSettings(input: SettingsUpdateInput) {
  const before = await loadSettings();
  const { seo, brandLogo, ...top } = input;
  const { ogImage, ...seoRest } = seo;

  // Dotted paths keep fields the form doesn't send (media refs, sections, contact) untouched.
  const set: Record<string, unknown> = { ...top };
  for (const [field, value] of Object.entries(seoRest)) set[`seo.${field}`] = value;
  if (brandLogo !== undefined) set.brandLogo = brandLogo;
  if (ogImage !== undefined) set["seo.ogImage"] = ogImage;

  const after = await SiteSettings.findOneAndUpdate(KEY, { $set: set }, { new: true, runValidators: true })
    .select("-__v")
    .lean();
  if (!after) throw new Error("SiteSettings singleton missing");

  if (brandLogo !== undefined) removeReplacedMedia(before.brandLogo, after.brandLogo);
  if (ogImage !== undefined) removeReplacedMedia(before.seo?.ogImage, after.seo?.ogImage);
  void revalidate(SETTINGS_TAGS);
  return after;
}

export async function setSection({ key, visible }: SectionVisibilityInput) {
  await ensureSettings();
  const after = await SiteSettings.findOneAndUpdate(KEY, { $set: { [`sections.${key}`]: visible } }, { new: true })
    .select("sections")
    .lean();
  void revalidate(SETTINGS_TAGS);
  return after?.sections;
}

/** Changes only the contact fields that were sent; the others (and the document's other contact fields) stay as they are. */
export async function updateContact(input: ContactSettingsUpdateInput) {
  await ensureSettings();
  const set = Object.fromEntries(Object.entries(input).filter(([, v]) => v !== undefined).map(([k, v]) => [`contact.${k}`, v]));
  const after = await SiteSettings.findOneAndUpdate(KEY, { $set: set }, { new: true, runValidators: true })
    .select("contact")
    .lean();
  void revalidate(SETTINGS_TAGS);
  return after?.contact;
}

export async function resetSettings() {
  const before = await loadSettings();
  const after = await SiteSettings.findOneAndUpdate(KEY, { $set: buildDefaultSettings() }, { new: true, runValidators: true })
    .select("-__v")
    .lean();
  if (!after) throw new Error("SiteSettings singleton missing");
  removeReplacedMedia(before.brandLogo, after.brandLogo);
  removeReplacedMedia(before.seo?.ogImage, after.seo?.ogImage);
  void revalidate(SETTINGS_TAGS);
  return after;
}
