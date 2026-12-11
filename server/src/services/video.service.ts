import {
  CACHE_TAGS,
  parseVideoUrl,
  type VideoAdminQuery,
  type VideoCreateInput,
  type VideoPublicQuery,
  type VideoUpdateInput,
} from "@rohan/shared";
import { trusted, type QueryFilter } from "mongoose";
import { Video, type VideoDoc } from "@/models/Video";
import { destroyMedia } from "@/services/media.service";
import { revalidate } from "@/services/revalidate.service";
import { ApiError } from "@/utils/apiError";
import { paginate } from "@/utils/paginate";

const TAGS = [CACHE_TAGS.videos, CACHE_TAGS.home];
const notFound = () => new ApiError(404, "NOT_FOUND", "Video not found");
const CARD_FIELDS =
  "title description url platform embedUrl thumbnail thumbnailUrl duration category isReel featured featuredOrder publishedAt views";
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Platform / embed / id / thumbnail derived from the pasted link. */
function derive(url: string) {
  const p = parseVideoUrl(url);
  return {
    parsed: p,
    fields: { platform: p.platform, externalId: p.externalId ?? null, embedUrl: p.embedUrl ?? null, thumbnailUrl: p.thumbnailUrl ?? null },
  };
}

async function nextFeaturedOrder() {
  const last = await Video.findOne({ featured: true, featuredOrder: trusted({ $ne: null }) })
    .sort({ featuredOrder: -1 })
    .select("featuredOrder")
    .lean();
  return last?.featuredOrder != null ? last.featuredOrder + 1 : 0;
}

// ---------- admin ----------

async function getCounts() {
  const [all, published, featured] = await Promise.all([
    Video.countDocuments({}),
    Video.countDocuments({ status: "published" }),
    Video.countDocuments({ featured: true }),
  ]);
  return { all, published, draft: all - published, featured };
}

export async function listAdmin(query: VideoAdminQuery) {
  const filter: QueryFilter<VideoDoc> = {};
  if (query.status === "published" || query.status === "draft") filter.status = query.status;
  if (query.status === "featured") filter.featured = true;
  if (query.platform) filter.platform = query.platform;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: rx }, { description: rx }];
  }
  const [page, counts] = await Promise.all([
    paginate(Video, filter, { page: query.page, limit: query.limit, sort: { createdAt: -1, _id: -1 }, select: "-__v" }),
    getCounts(),
  ]);
  return { ...page, counts };
}

export async function createVideo(input: VideoCreateInput) {
  const { parsed, fields } = derive(input.url);
  const featuredOrder = input.featured && input.featuredOrder === undefined ? await nextFeaturedOrder() : input.featuredOrder;
  const doc = await Video.create({
    ...input,
    ...fields,
    isReel: input.isReel ?? parsed.isReel ?? false,
    featuredOrder,
    publishedAt: input.status === "published" ? (input.publishedAt ?? new Date()) : input.publishedAt,
  });
  void revalidate(TAGS);
  return doc.toJSON();
}

export async function updateVideo(id: string, input: VideoUpdateInput) {
  const before = await Video.findById(id).lean();
  if (!before) throw notFound();

  const set: Record<string, unknown> = { ...input };
  if (input.url !== undefined) {
    const { parsed, fields } = derive(input.url);
    Object.assign(set, fields);
    if (input.isReel === undefined && parsed.isReel) set.isReel = true;
  }
  if (input.featured && input.featuredOrder === undefined && before.featuredOrder == null) {
    set.featuredOrder = await nextFeaturedOrder();
  }
  const nextStatus = input.status ?? before.status;
  if (input.publishedAt === undefined && nextStatus === "published" && !before.publishedAt) set.publishedAt = new Date();

  const after = await Video.findByIdAndUpdate(id, { $set: set }, { new: true, runValidators: true }).select("-__v").lean();
  if (!after) throw notFound();

  if (before.thumbnail?.publicId && before.thumbnail.publicId !== after.thumbnail?.publicId) {
    void destroyMedia(before.thumbnail.publicId);
  }
  void revalidate(TAGS);
  return after;
}

export async function deleteVideo(id: string) {
  const doc = await Video.findByIdAndDelete(id).lean();
  if (!doc) throw notFound();
  if (doc.thumbnail?.publicId) void destroyMedia(doc.thumbnail.publicId);
  void revalidate(TAGS);
}

// ---------- public ----------

const published = (): QueryFilter<VideoDoc> => ({ status: "published", publishedAt: trusted({ $lte: new Date() }) });

export async function listPublic(query: VideoPublicQuery) {
  const filter: QueryFilter<VideoDoc> = published();
  if (query.platform) filter.platform = query.platform;
  if (query.category) filter.category = query.category;
  if (query.featured !== undefined) filter.featured = query.featured;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: rx }, { description: rx }];
  }
  // Featured videos follow the dashboard's manual order; everything else is newest first.
  const sort: Record<string, 1 | -1> =
    query.featured === true ? { featuredOrder: 1, publishedAt: -1, _id: -1 } : { publishedAt: -1, _id: -1 };
  return paginate(Video, filter, { page: query.page, limit: query.limit, sort, select: `${CARD_FIELDS} -_id` });
}

export function countPublished() {
  return Video.countDocuments(published());
}

/** Featured videos (in their manual order) first, then the newest, as cards — used by the home page. */
export async function listHome(limit: number) {
  const select = `${CARD_FIELDS} -_id`;
  const featured = await Video.find({ ...published(), featured: true })
    .sort({ featuredOrder: 1, publishedAt: -1, _id: -1 })
    .limit(limit)
    .select(select)
    .lean();
  if (featured.length >= limit) return featured;
  const rest = await Video.find({ ...published(), featured: false })
    .sort({ publishedAt: -1, _id: -1 })
    .limit(limit - featured.length)
    .select(select)
    .lean();
  return [...featured, ...rest];
}
