import { z } from "zod";
import { hrefSchema, httpUrl, mediaRefSchema } from "./common";

export const cvSchema = z.object({
  /** Cloudinary URL of an uploaded PDF, or any external http(s) URL. */
  url: httpUrl,
  /** Set only for uploaded files (lets the server delete them when replaced). */
  publicId: z.string().trim().min(1).max(300).optional(),
  fileName: z.string().trim().max(120).optional(),
});

export const aboutUpdateSchema = z.object({
  heading: z.string().trim().min(1).max(60),
  paragraphs: z
    .array(
      z
        .string()
        .trim()
        .min(10, "Each paragraph needs at least 10 characters")
        .max(600),
    )
    .min(1, "Add at least one paragraph")
    .max(4),
  image: mediaRefSchema.nullable().optional(),
  cv: cvSchema.nullable().optional(),
  seeWorkHref: hrefSchema,
});

export type AboutUpdateInput = z.infer<typeof aboutUpdateSchema>;
export type AboutFormInput = z.input<typeof aboutUpdateSchema>;
