import {
  CACHE_TAGS,
  projectTag,
  type ProjectAdminQuery,
  type ProjectCreateInput,
  type ProjectPublicQuery,
  type ProjectUpdateInput,
} from "@/shared";
import { trusted, type QueryFilter } from "mongoose";
import { Project, type ProjectDoc } from "@/models/Project";
import { destroyMedia } from "@/services/media.service";
import { revalidate } from "@/services/revalidate.service";
import { ApiError } from "@/utils/apiError";
import { paginate } from "@/utils/paginate";
import { uniqueSlug } from "@/utils/slug";

const notFound = () => new ApiError(404, "NOT_FOUND", "Project not found");
const tagsFor = (...slugs: string[]) => [CACHE_TAGS.projects, CACHE_TAGS.home, ...new Set(slugs.map(projectTag))];

const CARD_FIELDS = "title slug category summary techStack coverImage liveUrl repoUrl featured publishedAt order -_id";
const RELATED_COUNT = 3;

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ---------- admin ----------

export async function listAdmin(query: ProjectAdminQuery) {
  const filter: QueryFilter<ProjectDoc> = {};
  if (query.status === "published" || query.status === "draft") filter.status = query.status;
  if (query.status === "featured") filter.featured = true;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: rx }, { summary: rx }, { techStack: rx }];
  }
  const [page, counts] = await Promise.all([
    paginate(Project, filter, { page: query.page, limit: query.limit, sort: { order: 1, _id: 1 }, select: "-__v" }),
    getCounts(),
  ]);
  return { ...page, counts };
}

async function getCounts() {
  const [all, published, featured] = await Promise.all([
    Project.countDocuments({}),
    Project.countDocuments({ status: "published" }),
    Project.countDocuments({ featured: true }),
  ]);
  return { all, published, draft: all - published, featured };
}

export async function getAdmin(id: string) {
  const doc = await Project.findById(id).select("-__v").lean();
  if (!doc) throw notFound();
  return doc;
}

async function resolveSlug(title: string, requested: string | undefined, excludeId?: string) {
  if (!requested) return uniqueSlug(Project, title, excludeId);
  const filter: Record<string, unknown> = { slug: requested };
  if (excludeId) filter._id = trusted({ $ne: excludeId });
  if (await Project.exists(filter)) throw new ApiError(409, "CONFLICT", "That slug is already in use");
  return requested;
}

/** The Home page shows the featured projects, so at most this many can be featured at once. */
export const MAX_FEATURED = 4;

async function assertRoomToFeature(excludeId?: string) {
  const filter: QueryFilter<ProjectDoc> = { featured: true };
  if (excludeId) filter._id = trusted({ $ne: excludeId });
  if ((await Project.countDocuments(filter)) >= MAX_FEATURED) {
    throw new ApiError(400, "VALIDATION_ERROR", "Validation failed", {
      fieldErrors: { featured: [`Only ${MAX_FEATURED} projects can be featured on Home. Un-feature one first.`] },
    });
  }
}

export async function createProject(input: ProjectCreateInput) {
  if (input.featured) await assertRoomToFeature();
  const last = await Project.findOne().sort({ order: -1 }).select("order").lean();
  const slug = await resolveSlug(input.title, input.slug);
  const doc = await Project.create({
    ...input,
    slug,
    order: last ? last.order + 1 : 0,
    publishedAt: input.status === "published" ? new Date() : undefined,
  });
  void revalidate(tagsFor(slug));
  return doc.toJSON();
}

export async function updateProject(id: string, input: ProjectUpdateInput) {
  const before = await Project.findById(id).lean();
  if (!before) throw notFound();

  if (input.featured && !before.featured) await assertRoomToFeature(id);

  const nextStatus = input.status ?? before.status;
  const nextCover = input.coverImage === undefined ? before.coverImage : input.coverImage;
  if (nextStatus === "published" && !nextCover) {
    throw new ApiError(400, "VALIDATION_ERROR", "Validation failed", {
      fieldErrors: { coverImage: ["A cover image is required to publish"] },
    });
  }

  const { slug: requestedSlug, ...rest } = input;
  const set: Record<string, unknown> = { ...rest };
  if (requestedSlug && requestedSlug !== before.slug) set.slug = await resolveSlug(before.title, requestedSlug, id);
  if (nextStatus === "published" && !before.publishedAt) set.publishedAt = new Date();

  const after = await Project.findByIdAndUpdate(id, { $set: set }, { new: true, runValidators: true }).select("-__v").lean();
  if (!after) throw notFound();

  // Media that is no longer referenced is removed from Cloudinary.
  const kept = new Set([after.coverImage?.publicId, ...(after.gallery ?? []).map((g) => g.publicId)]);
  for (const m of [before.coverImage, ...(before.gallery ?? [])]) if (m?.publicId && !kept.has(m.publicId)) void destroyMedia(m.publicId);

  void revalidate(tagsFor(before.slug, after.slug));
  return after;
}

export async function deleteProject(id: string) {
  const doc = await Project.findByIdAndDelete(id).lean();
  if (!doc) throw notFound();
  for (const m of [doc.coverImage, ...(doc.gallery ?? [])]) if (m?.publicId) void destroyMedia(m.publicId);
  void revalidate(tagsFor(doc.slug));
}

/** `ids` must be exactly the current set of projects; `order` becomes the array index. */
export async function reorderProjects(ids: string[]) {
  const existing = await Project.find().select("_id slug").lean();
  const known = new Set(existing.map((p) => String(p._id)));
  if (ids.length !== known.size || new Set(ids).size !== ids.length || ids.some((id) => !known.has(id))) {
    throw new ApiError(400, "VALIDATION_ERROR", "ids must list every project exactly once");
  }
  await Project.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })));
  void revalidate(tagsFor(...existing.map((p) => p.slug)));
  return (await listAdmin({ page: 1, limit: 50, status: "all" })).items;
}

// ---------- public ----------

const published = (): QueryFilter<ProjectDoc> => ({ status: "published", publishedAt: trusted({ $lte: new Date() }) });

export async function listPublic(query: ProjectPublicQuery) {
  const filter: QueryFilter<ProjectDoc> = published();
  if (query.category) filter.category = query.category;
  if (query.featured !== undefined) filter.featured = query.featured;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: rx }, { summary: rx }, { techStack: rx }];
  }
  const sorts: Record<ProjectPublicQuery["sort"], Record<string, 1 | -1>> = {
    newest: { publishedAt: -1, _id: -1 },
    featured: { featured: -1, publishedAt: -1, _id: -1 },
    order: { order: 1, _id: 1 },
  };
  const sort = sorts[query.sort];
  return paginate(Project, filter, { page: query.page, limit: query.limit, sort, select: CARD_FIELDS });
}

export async function getPublicBySlug(slug: string) {
  const project = await Project.findOne({ slug, ...published() }).select("-__v -_id -status").lean();
  if (!project) throw notFound();

  const related = await Project.find({ ...published(), category: project.category, slug: trusted({ $ne: slug }) })
    .sort({ order: 1, _id: 1 })
    .limit(RELATED_COUNT)
    .select(CARD_FIELDS)
    .lean();
  if (related.length < RELATED_COUNT) {
    const have = [slug, ...related.map((r) => r.slug)];
    const more = await Project.find({ ...published(), slug: trusted({ $nin: have }) })
      .sort({ order: 1, _id: 1 })
      .limit(RELATED_COUNT - related.length)
      .select(CARD_FIELDS)
      .lean();
    related.push(...more);
  }
  return { ...project, related };
}

export async function listSlugs() {
  return Project.find(published()).sort({ order: 1, _id: 1 }).select("slug updatedAt -_id").lean();
}

export function countPublished() {
  return Project.countDocuments(published());
}
