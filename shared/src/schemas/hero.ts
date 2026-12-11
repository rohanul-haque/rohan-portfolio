import { z } from "zod";
import { hrefSchema, mediaRefSchema } from "./common";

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
