import { z } from "zod";
import { VIDEO_CATEGORIES, VIDEO_PLATFORMS } from "../constants";
import { httpUrl, mediaRefSchema, pagination } from "./common";

export const DURATION_REGEX = /^(\d{1,2}:)?\d{1,2}:\d{2}$/;

/** No `.default()`s: the update schema is a partial of this and must not overwrite omitted fields. */
const videoBase = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().trim().max(500).optional(),
  /** Platform, embed URL, external id and thumbnail are derived from this on the server. */
  url: httpUrl,
  /** Custom thumbnail; wins over the auto one. `null` removes it. */
  thumbnail: mediaRefSchema.nullable().optional(),
  duration: z.union([z.string().trim().regex(DURATION_REGEX, "Use mm:ss or h:mm:ss"), z.literal("")]).optional(),
  category: z.enum(VIDEO_CATEGORIES).optional(),
  /** Omitted → true for YouTube Shorts / Instagram reels. */
  isReel: z.boolean().optional(),
  featured: z.boolean().optional(),
  /** Omitted when featuring → appended after the current featured videos. */
  featuredOrder: z.number().int().min(0).optional(),
  status: z.enum(["draft", "published"]).optional(),
  publishedAt: z.coerce.date().optional(),
  /** Entered by hand. */
  views: z.number().int().min(0).optional(),
});

export const videoCreateSchema = videoBase;
export const videoUpdateSchema = videoBase.partial();

export const videoPublicQuery = pagination.extend({
  platform: z.enum(VIDEO_PLATFORMS).optional(),
  category: z.enum(VIDEO_CATEGORIES).optional(),
  featured: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export const VIDEO_ADMIN_STATUSES = ["all", "published", "draft", "featured"] as const;
export const videoAdminQuery = pagination.extend({
  status: z.enum(VIDEO_ADMIN_STATUSES).default("all"),
  platform: z.enum(VIDEO_PLATFORMS).optional(),
});

export type VideoCreateInput = z.infer<typeof videoCreateSchema>;
export type VideoUpdateInput = z.infer<typeof videoUpdateSchema>;
export type VideoFormInput = z.input<typeof videoCreateSchema>;
export type VideoPublicQuery = z.infer<typeof videoPublicQuery>;
export type VideoAdminQuery = z.infer<typeof videoAdminQuery>;
