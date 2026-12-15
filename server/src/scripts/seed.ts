import bcrypt from "bcrypt";
import { z } from "zod";
import { connectDb, disconnectDb } from "@/config/db";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { trusted } from "mongoose";
import { Admin } from "@/models/Admin";
import { About } from "@/models/About";
import { ContactMessage } from "@/models/ContactMessage";
import { Counter } from "@/models/Counter";
import { Hero } from "@/models/Hero";
import { Post } from "@/models/Post";
import { Project } from "@/models/Project";
import { Marquee } from "@/models/Marquee";
import { Skill } from "@/models/Skill";
import { SiteSettings } from "@/models/SiteSettings";
import { TeamMember } from "@/models/TeamMember";
import { Timeline } from "@/models/Timeline";
import { Video } from "@/models/Video";
import { ensureAbout } from "@/services/about.service";
import { ensureHero } from "@/services/hero.service";
import { ensureMarquee } from "@/services/marquee.service";
import { processContent } from "@/services/post.service";
import { ensureSettings } from "@/services/settings.service";
import { baseSlug } from "@/utils/slug";
import { parseVideoUrl } from "@/shared";
import { MESSAGES } from "@/scripts/seed-data/messages";
import { POSTS } from "@/scripts/seed-data/posts";
import { PROJECTS } from "@/scripts/seed-data/projects";
import { COUNTERS, SETTINGS_EXTRAS, SKILLS, TEAM, TIMELINE } from "@/scripts/seed-data/site";
import { VIDEOS } from "@/scripts/seed-data/videos";

const BCRYPT_COST = 12;
const DEFAULT_ADMIN_NAME = "Rohanul Haque Rohan";

const adminCredentials = z.object({
  email: z.string().email(),
  password: z.string().min(12, "ADMIN_PASSWORD must be at least 12 characters"),
});

/** Creates the admin, or updates its password hash if the email already exists. */
export async function seedAdmin(email: string, password: string): Promise<void> {
  const creds = adminCredentials.parse({ email, password });
  const passwordHash = await bcrypt.hash(creds.password, BCRYPT_COST);
  await Admin.updateOne(
    { email: creds.email.toLowerCase() },
    {
      $set: { passwordHash, passwordChangedAt: new Date(), failedLoginCount: 0 },
      $unset: { lockUntil: "" },
      $setOnInsert: { name: DEFAULT_ADMIN_NAME },
    },
    { upsert: true },
  );
}

// ---------- sample content (BE-20) ----------

const DAY_MS = 86_400_000;
const date = (iso: string) => new Date(`${iso}T09:00:00.000Z`);
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

type Seedable = {
  exists(filter: Record<string, unknown>): PromiseLike<unknown>;
  create(doc: Record<string, unknown>): PromiseLike<unknown>;
};

/** Every content collection. Admin is deliberately not in this list. */
const CONTENT_MODELS: Array<{ deleteMany(filter: Record<string, unknown>): PromiseLike<unknown> }> = [
  SiteSettings, Hero, Marquee, About, Counter, Skill, Timeline, Project, TeamMember, Post, Video, ContactMessage,
];

/** Inserts `doc` only when nothing matches `filter`, so re-running never duplicates or overwrites dashboard edits. */
async function insertIfMissing(model: Seedable, filter: Record<string, unknown>, doc: Record<string, unknown>): Promise<boolean> {
  if (await model.exists(filter)) return false;
  await model.create(doc);
  return true;
}

/** Sets each leaf of `values` under `prefix` only where the stored settings value is missing or empty. */
async function fillSettings(prefix: string, values: Record<string, unknown>): Promise<void> {
  for (const [key, value] of Object.entries(values)) {
    const path = `${prefix}.${key}`;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      await fillSettings(path, value as Record<string, unknown>);
      continue;
    }
    const empty = [{ [path]: trusted({ $exists: false }) }, { [path]: "" }, { [path]: null }];
    await SiteSettings.updateOne({ key: "global", $or: empty }, { $set: { [path]: value } });
  }
}

export type SeedContentResult = Record<string, number>;

/**
 * Fills the database with the sample content from the Stitch screens.
 * Idempotent: items are matched by slug / title / name and never overwritten.
 * `reset` first drops every content collection (never the Admin).
 */
export async function seedContent({ reset = false }: { reset?: boolean } = {}): Promise<SeedContentResult> {
  if (reset) await Promise.all(CONTENT_MODELS.map((m) => m.deleteMany({})));

  // Singletons: create the defaults (they already match the Stitch copy), then fill the blanks.
  await Promise.all([ensureSettings(), ensureHero(), ensureMarquee(), ensureAbout()]);
  for (const [group, values] of Object.entries(SETTINGS_EXTRAS)) await fillSettings(group, values);

  const added: SeedContentResult = {};
  const count = (key: string, inserted: boolean) => { if (inserted) added[key] = (added[key] ?? 0) + 1; };

  for (const c of COUNTERS) count("counters", await insertIfMissing(Counter, { label: c.label }, c));
  for (const k of SKILLS) count("skills", await insertIfMissing(Skill, { category: k.category, name: k.name }, k));
  for (const t of TIMELINE) count("timeline", await insertIfMissing(Timeline, { type: t.type, title: t.title }, t));
  for (const m of TEAM) count("team", await insertIfMissing(TeamMember, { name: m.name }, m));

  for (const [i, p] of PROJECTS.entries()) {
    const { featured = false, ...rest } = p;
    const slug = baseSlug(p.title);
    count("projects", await insertIfMissing(Project, { slug }, {
      ...rest, slug, featured, status: "published", order: i, publishedAt: new Date(date("2026-12-01").getTime() - i * 10 * DAY_MS),
      liveUrl: `https://example.com/${slug}`, repoUrl: `https://github.com/example/${slug}`,
    }));
  }

  for (const p of POSTS) {
    const slug = p.slug ?? baseSlug(p.title);
    const derived = processContent(p.body.map((para) => `<p>${escapeHtml(para)}</p>`).join(""), { excerpt: p.excerpt, readingTime: p.readingTime });
    count("posts", await insertIfMissing(Post, { slug }, {
      ...derived, title: p.title, slug, source: p.source, tags: p.tags, views: p.views, featured: p.featured ?? false,
      originalUrl: p.source === "original" ? undefined : `https://${p.source}.com/example/${slug}`,
      status: "published", publishedAt: date(p.publishedAt),
    }));
  }

  for (const v of VIDEOS) {
    const parsed = parseVideoUrl(v.url);
    count("videos", await insertIfMissing(Video, { title: v.title }, {
      title: v.title, url: v.url, platform: parsed.platform, externalId: parsed.externalId, embedUrl: parsed.embedUrl,
      thumbnailUrl: parsed.thumbnailUrl, duration: v.duration, category: v.category, views: v.views,
      featured: v.featured ?? false, featuredOrder: v.featuredOrder, isReel: false, status: "published", publishedAt: date(v.publishedAt),
    }));
  }

  for (const m of MESSAGES) {
    const createdAt = new Date(Date.now() - m.minutesAgo * 60_000);
    const replies = "reply" in m ? [{ body: m.reply, sentAt: createdAt }] : [];
    count("messages", await insertIfMissing(ContactMessage, { email: m.email, message: m.message }, {
      name: m.name, email: m.email, subject: m.subject, budget: "budget" in m ? m.budget : undefined, message: m.message,
      status: m.status, readAt: m.status === "unread" ? undefined : createdAt, replies, createdAt,
    }));
  }

  return added;
}

async function main(): Promise<void> {
  const args = new Set(process.argv.slice(2));
  const withContent = args.has("--content");
  const reset = args.has("--reset");
  if (reset && !withContent) throw new Error("--reset only applies together with --content");
  if (reset && env.NODE_ENV === "production") throw new Error("Refusing to --reset in production");

  await connectDb();
  await seedAdmin(env.ADMIN_EMAIL, env.ADMIN_PASSWORD);
  logger.info(`Admin ready: ${env.ADMIN_EMAIL.toLowerCase()}`);
  if (withContent) {
    const added = await seedContent({ reset });
    logger.info({ added, reset }, "Sample content seeded");
  }
  await disconnectDb();
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch((err: unknown) => {
    logger.error({ message: err instanceof Error ? err.message : String(err) }, "Seed failed");
    process.exit(1);
  });
}
