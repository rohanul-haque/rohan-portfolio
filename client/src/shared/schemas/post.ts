import { z } from "zod";
import { POST_SOURCES } from "../constants";
import { httpUrl, mediaRefSchema, pagination, seoFieldsSchema, slugSchema } from "./common";

/** No `.default()`s: the update schema is a partial of this and must not overwrite omitted fields. */
const postBase = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(140),
  /** Optional: generated from the title when omitted. */
  slug: slugSchema.optional(),
  /** Empty / omitted → first 180 characters of the content. */
  excerpt: z.string().trim().max(220).optional(),
  contentHtml: z.string().trim().min(1, "Write something first").max(200_000),
  coverImage: mediaRefSchema.nullable().optional(),
  source: z.enum(POST_SOURCES).optional(),
  originalUrl: z.union([httpUrl, z.literal("")]).optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(8).optional(),
  /** Minutes. Omitted → computed from the content. */
  readingTime: z.number().int().min(1).max(999).optional(),
  share: z
    .object({ facebook: z.boolean(), instagram: z.boolean(), linkedin: z.boolean() })
    .partial()
    .optional(),
  /** "Pin" */
  featured: z.boolean().optional(),
  status: z.enum(["draft", "published"]).optional(),
  /** Omitted → now on first publish. A future date schedules the post. */
  publishedAt: z.coerce.date().optional(),
  seo: seoFieldsSchema.optional(),
});

export const postCreateSchema = postBase;
export const postUpdateSchema = postBase.partial();

export const postSlugParams = z.object({ slug: slugSchema });

export const postPublicQuery = pagination.extend({
  source: z.enum(POST_SOURCES).optional(),
  tag: z.string().trim().max(30).optional(),
});

export const POST_ADMIN_STATUSES = ["all", "published", "draft", "featured"] as const;
export const postAdminQuery = pagination.extend({
  status: z.enum(POST_ADMIN_STATUSES).default("all"),
});

export type PostCreateInput = z.infer<typeof postCreateSchema>;
export type PostUpdateInput = z.infer<typeof postUpdateSchema>;
export type PostFormInput = z.input<typeof postCreateSchema>;
export type PostPublicQuery = z.infer<typeof postPublicQuery>;
export type PostAdminQuery = z.infer<typeof postAdminQuery>;
