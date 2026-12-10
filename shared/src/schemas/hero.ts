import { z } from "zod";
import { mediaRefSchema } from "./common";

const isHttpUrl = (v: string) => /^https?:\/\//i.test(v) && z.url().safeParse(v).success;

/** `#anchor`, `/path` (not protocol-relative `//host`), or an absolute http(s) URL. Never `javascript:` etc. */
const hrefSchema = z
  .string()
  .trim()
  .min(1, "Link is required")
  .max(300)
  .refine((v) => v.startsWith("#") || (v.startsWith("/") && !v.startsWith("//")) || isHttpUrl(v), {
    message: "Use #anchor, /path or a full URL",
  });

const ctaSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(30),
  href: hrefSchema,
});

export const heroUpdateSchema = z.object({
  greeting: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(80),
  nameBn: z.string().trim().max(80).optional(),
  roles: z.array(z.string().trim().min(1).max(40)).min(1, "Add at least one role").max(5),
  intro: z.string().trim().min(20, "Intro must be at least 20 characters").max(300),
  primaryCta: ctaSchema,
  secondaryCta: ctaSchema,
  image: mediaRefSchema.nullable().optional(),
  techMarquee: z.array(z.string().trim().min(1).max(24)).max(20),
});

export type HeroUpdateInput = z.infer<typeof heroUpdateSchema>;
export type HeroFormInput = z.input<typeof heroUpdateSchema>;
