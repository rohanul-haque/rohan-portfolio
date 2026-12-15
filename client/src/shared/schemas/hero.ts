import { z } from "zod";
import { hrefSchema, mediaRefSchema } from "./common";

const ctaSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(30),
  href: hrefSchema,
});

/** One small floating card over the hero image: an emoji (may be empty), a short line, and an on/off switch. */
const floatCardSchema = z.object({
  icon: z.string().trim().max(8, "One emoji at most"),
  text: z.string().trim().min(1, "Text is required").max(50, "Keep it under 50 characters"),
  visible: z.boolean(),
});

/** The three slots over the hero image, in order: top-left, middle-right, bottom-left. */
export const HERO_FLOAT_CARD_COUNT = 3;

export const heroUpdateSchema = z.object({
  greeting: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(80),
  nameBn: z.string().trim().max(80).optional(),
  roles: z.array(z.string().trim().min(1).max(40)).min(1, "Add at least one role").max(5),
  intro: z.string().trim().min(20, "Intro must be at least 20 characters").max(300),
  primaryCta: ctaSchema,
  secondaryCta: ctaSchema,
  image: mediaRefSchema.nullable().optional(),
  floatCards: z.array(floatCardSchema).length(HERO_FLOAT_CARD_COUNT).optional(),
});

export type HeroUpdateInput = z.infer<typeof heroUpdateSchema>;
export type HeroFormInput = z.input<typeof heroUpdateSchema>;
