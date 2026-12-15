import { z } from "zod";
import { PROJECT_CATEGORIES } from "../constants";
import { httpUrl, mediaRefSchema, pagination, seoFieldsSchema, slugSchema } from "./common";

const optionalText = (max: number) => z.string().trim().max(max).optional();
const optionalUrl = z.union([httpUrl, z.literal("")]).optional();
const list = (itemMax: number, max: number) => z.array(z.string().trim().min(1).max(itemMax)).max(max);

/** No `.default()`s here: the update schema is a partial of this and must not overwrite omitted fields. */
const projectBase = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(80),
  /** Optional: generated from the title when omitted. */
  slug: slugSchema.optional(),
  category: z.enum(PROJECT_CATEGORIES),
  summary: z.string().trim().min(20, "Summary must be at least 20 characters").max(200),
  role: optionalText(80),
  duration: optionalText(60),
  techStack: list(30, 12).min(1, "Add at least one technology"),
  liveUrl: optionalUrl,
  repoUrl: optionalUrl,
  coverImage: mediaRefSchema.nullable().optional(),
  gallery: z.array(mediaRefSchema).max(8).optional(),
  problem: optionalText(1500),
  solution: optionalText(1500),
  features: list(200, 12).optional(),
  featured: z.boolean().optional(),
  status: z.enum(["draft", "published"]).optional(),
  seo: seoFieldsSchema.optional(),
});

export const projectCreateSchema = projectBase.refine((v) => v.status !== "published" || !!v.coverImage, {
  path: ["coverImage"],
  message: "A cover image is required to publish",
});
/** Partial; the "published needs a cover" rule is checked in the service against the stored project. */
export const projectUpdateSchema = projectBase.partial();

export const projectPublicQuery = pagination.extend({
  category: z.enum(PROJECT_CATEGORIES).optional(),
  sort: z.enum(["order", "newest", "featured"]).default("order"),
  featured: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export const projectSlugParams = z.object({ slug: slugSchema });

export const PROJECT_ADMIN_STATUSES = ["all", "published", "draft", "featured"] as const;
export const projectAdminQuery = pagination.extend({
  status: z.enum(PROJECT_ADMIN_STATUSES).default("all"),
});

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
export type ProjectFormInput = z.input<typeof projectCreateSchema>;
export type ProjectPublicQuery = z.infer<typeof projectPublicQuery>;
export type ProjectAdminQuery = z.infer<typeof projectAdminQuery>;
