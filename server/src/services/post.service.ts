import {
  CACHE_TAGS,
  postTag,
  type PostAdminQuery,
  type PostCreateInput,
  type PostPublicQuery,
  type PostUpdateInput,
} from "@/shared";
import { trusted, type QueryFilter } from "mongoose";
import { createHmac } from "node:crypto";
import { env } from "@/config/env";
import { Post, type PostDoc } from "@/models/Post";
import { PostView } from "@/models/PostView";
import { destroyMedia } from "@/services/media.service";
import { revalidate } from "@/services/revalidate.service";
import { ApiError } from "@/utils/apiError";
import { paginate } from "@/utils/paginate";
import { deriveExcerpt, detectLanguage, htmlToText } from "@/utils/postContent";
import { readingTime } from "@/utils/readingTime";
import { sanitizeRichHtml } from "@/utils/sanitizeHtml";
import { numberedSlug } from "@/utils/slug";

const notFound = () => new ApiError(404, "NOT_FOUND", "Post not found");
const tagsFor = (...slugs: string[]) => [CACHE_TAGS.posts, CACHE_TAGS.home, ...new Set(slugs.map(postTag))];
const CARD_FIELDS = "title slug excerpt coverImage source tags language readingTime featured publishedAt views -_id";
const RELATED_COUNT = 3;
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Derived fields computed from the (untrusted) HTML. */
export function processContent(rawHtml: string, overrides: { readingTime?: number; excerpt?: string }) {
  const contentHtml = sanitizeRichHtml(rawHtml);
  const contentText = htmlToText(contentHtml);
  return {
    contentHtml,
    contentText,
    readingTime: overrides.readingTime ?? readingTime(contentText),
    language: detectLanguage(contentText),
    excerpt: overrides.excerpt || deriveExcerpt(contentText),
  };
}

const withoutText = <T extends object>(doc: T) => {
  const { contentText: _t, ...rest } = doc as T & { contentText?: string };
  return rest;
};

// ---------- admin ----------

async function getCounts() {
  const [all, published, featured] = await Promise.all([
    Post.countDocuments({}),
    Post.countDocuments({ status: "published" }),
    Post.countDocuments({ featured: true }),
  ]);
  return { all, published, draft: all - published, featured };
}

export async function listAdmin(query: PostAdminQuery) {
  const filter: QueryFilter<PostDoc> = {};
  if (query.status === "published" || query.status === "draft") filter.status = query.status;
  if (query.status === "featured") filter.featured = true;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }];
  }
  const [page, counts] = await Promise.all([
    paginate(Post, filter, {
      page: query.page,
      limit: query.limit,
      sort: { createdAt: -1, _id: -1 },
      select: "-__v -contentHtml",
    }),
    getCounts(),
  ]);
  return { ...page, counts };
}

export async function getAdmin(id: string) {
  const doc = await Post.findById(id).select("-__v").lean();
  if (!doc) throw notFound();
  return doc;
}

async function resolveSlug(title: string, requested: string | undefined, excludeId?: string) {
  if (!requested) return numberedSlug(Post, title, excludeId);
  const filter: Record<string, unknown> = { slug: requested };
  if (excludeId) filter._id = trusted({ $ne: excludeId });
  if (await Post.exists(filter)) throw new ApiError(409, "CONFLICT", "That slug is already in use");
  return requested;
}

export async function createPost(input: PostCreateInput) {
  const { contentHtml: rawHtml, readingTime: rt, excerpt, slug: requested, publishedAt, ...rest } = input;
  const slug = await resolveSlug(input.title, requested);
  const derived = processContent(rawHtml, { readingTime: rt, excerpt });
  const doc = await Post.create({
    ...rest,
    ...derived,
    slug,
    publishedAt: input.status === "published" ? (publishedAt ?? new Date()) : publishedAt,
  });
  void revalidate(tagsFor(slug));
  return withoutText(doc.toJSON());
}

export async function updatePost(id: string, input: PostUpdateInput) {
  const before = await Post.findById(id).lean();
  if (!before) throw notFound();

  const { contentHtml: rawHtml, slug: requested, publishedAt, readingTime: rt, excerpt, ...rest } = input;
  const set: Record<string, unknown> = { ...rest };

  if (rawHtml !== undefined) {
    // A hand-written excerpt is kept; one that was derived from the old content follows the new content.
    const wasDerived = before.excerpt === deriveExcerpt(htmlToText(before.contentHtml));
    const keep = excerpt ?? (wasDerived ? undefined : before.excerpt);
    Object.assign(set, processContent(rawHtml, { readingTime: rt, excerpt: keep }));
  } else {
    if (excerpt !== undefined) set.excerpt = excerpt || deriveExcerpt(htmlToText(before.contentHtml));
    if (rt !== undefined) set.readingTime = rt;
  }

  if (requested && requested !== before.slug) set.slug = await resolveSlug(before.title, requested, id);

  const nextStatus = input.status ?? before.status;
  if (publishedAt !== undefined) set.publishedAt = publishedAt;
  else if (nextStatus === "published" && !before.publishedAt) set.publishedAt = new Date();

  const after = await Post.findByIdAndUpdate(id, { $set: set }, { new: true, runValidators: true }).select("-__v").lean();
  if (!after) throw notFound();

  if (before.coverImage?.publicId && before.coverImage.publicId !== after.coverImage?.publicId) {
    void destroyMedia(before.coverImage.publicId);
  }
  void revalidate(tagsFor(before.slug, after.slug));
  return after;
}

export async function deletePost(id: string) {
  const doc = await Post.findByIdAndDelete(id).lean();
  if (!doc) throw notFound();
  if (doc.coverImage?.publicId) void destroyMedia(doc.coverImage.publicId);
  await PostView.deleteMany({ post: doc._id });
  void revalidate(tagsFor(doc.slug));
}

// ---------- public ----------

const published = (): QueryFilter<PostDoc> => ({ status: "published", publishedAt: trusted({ $lte: new Date() }) });

export async function listPublic(query: PostPublicQuery) {
  const filter: QueryFilter<PostDoc> = published();
  if (query.source) filter.source = query.source;
  if (query.tag) filter.tags = query.tag;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }];
  }

  // Unfiltered list: the latest featured post is shown on its own (page 1) and left out of the items.
  const unfiltered = !query.q && !query.source && !query.tag;
  let featured: Awaited<ReturnType<typeof findFeatured>> = null;
  if (unfiltered) {
    featured = await findFeatured();
    if (featured) filter._id = trusted({ $ne: featured._id });
  }

  const { items, meta } = await paginate(Post, filter, {
    page: query.page,
    limit: query.limit,
    sort: { publishedAt: -1, _id: -1 },
    select: CARD_FIELDS,
  });
  return { items, meta, featured: unfiltered && query.page === 1 && featured ? stripId(featured) : null };
}

async function findFeatured() {
  return Post.findOne({ ...published(), featured: true }).sort({ publishedAt: -1, _id: -1 }).select(`${CARD_FIELDS.replace(" -_id", "")} _id`).lean();
}
const stripId = <T extends { _id?: unknown }>(doc: T) => {
  const { _id: _ignored, ...rest } = doc;
  return rest;
};

export async function getPublicBySlug(slug: string) {
  const post = await Post.findOne({ slug, ...published() }).select("-__v -_id -status").lean();
  if (!post) throw notFound();

  const related = await Post.find({ ...published(), source: post.source, slug: trusted({ $ne: slug }) })
    .sort({ publishedAt: -1, _id: -1 })
    .limit(RELATED_COUNT)
    .select(CARD_FIELDS)
    .lean();
  if (related.length < RELATED_COUNT) {
    const have = [slug, ...related.map((r) => r.slug)];
    const more = await Post.find({ ...published(), slug: trusted({ $nin: have }) })
      .sort({ publishedAt: -1, _id: -1 })
      .limit(RELATED_COUNT - related.length)
      .select(CARD_FIELDS)
      .lean();
    related.push(...more);
  }
  return { ...post, related };
}

export async function listSlugs() {
  return Post.find(published()).sort({ publishedAt: -1 }).select("slug updatedAt -_id").lean();
}

/**
 * Returns false when the post doesn't exist / isn't public. Views are shown on the list, the article and the
 * home cards, so the cache tags are revalidated to keep those numbers in sync (one call per visitor per day).
 */
export async function incrementViews(slug: string): Promise<boolean> {
  const res = await Post.updateOne({ slug, ...published() }, { $inc: { views: 1 } });
  if (res.matchedCount === 0) return false;
  void revalidate(tagsFor(slug));
  return true;
}

/** Keyed hash of the visitor IP: lets us recognise a repeat visit without keeping the address itself. */
function hashIp(ip: string): string {
  return createHmac("sha256", env.JWT_SECRET).update(ip).digest("hex");
}

/**
 * Counts the view only the first time this IP opens this post. The unique (post, ipHash) index decides, so two
 * parallel requests from one IP still count once. Returns false when the post doesn't exist / isn't public.
 */
export async function registerView(slug: string, ip: string): Promise<boolean> {
  const post = await Post.findOne({ slug, ...published() }).select("_id").lean();
  if (!post) return false;
  try {
    await PostView.create({ post: post._id, ipHash: hashIp(ip) });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) return true; // this IP has already counted
    throw err;
  }
  return incrementViews(slug);
}

export function countPublished() {
  return Post.countDocuments(published());
}

/** Newest published posts as cards (no featured split) — used by the home page. */
export function listLatest(limit: number) {
  return Post.find(published()).sort({ publishedAt: -1, _id: -1 }).limit(limit).select(CARD_FIELDS).lean();
}
