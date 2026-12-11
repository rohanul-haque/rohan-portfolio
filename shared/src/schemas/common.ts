import { z } from "zod";

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
export const idParams = z.object({ id: objectId });
export const slugSchema = z
  .string()
  .trim()
  .max(90)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lowercase-with-dashes");
export const urlOrEmpty = z.union([z.url(), z.literal("")]).optional();
export const pagination = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  q: z.string().trim().max(100).optional(),
});
const isHttpUrl = (v: string) => /^https?:\/\//i.test(v) && z.url().safeParse(v).success;

/** Absolute http(s) URL only (rejects javascript:, data:, etc.). */
export const httpUrl = z.string().trim().max(500).refine(isHttpUrl, { message: "Enter a full http(s) URL" });

/** `#anchor`, `/path` (not protocol-relative `//host`), or an absolute http(s) URL. */
export const hrefSchema = z
  .string()
  .trim()
  .min(1, "Link is required")
  .max(300)
  .refine((v) => v.startsWith("#") || (v.startsWith("/") && !v.startsWith("//")) || isHttpUrl(v), {
    message: "Use #anchor, /path or a full URL",
  });

export const reorderSchema = z.object({ ids: z.array(objectId).min(1).max(200) });
export const mediaRefSchema = z.object({
  url: z.url(),
  publicId: z.string().min(1),
  width: z.number().int().optional(),
  height: z.number().int().optional(),
  format: z.string().optional(),
  alt: z.string().max(160).default(""),
});
export const seoFieldsSchema = z.object({
  title: z.string().max(60).optional(),
  description: z.string().max(160).optional(),
  ogImage: mediaRefSchema.nullable().optional(),
  noindex: z.boolean().optional(),
});

export type Pagination = z.infer<typeof pagination>;
export type MediaRef = z.infer<typeof mediaRefSchema>;
export type SeoFields = z.infer<typeof seoFieldsSchema>;
export type MediaRefInput = z.input<typeof mediaRefSchema>;
