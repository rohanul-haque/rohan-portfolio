import { z } from "zod";
import { SKILL_CATEGORIES } from "../constants";

export const skillSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(30),
  category: z.enum(SKILL_CATEGORIES),
  /** lucide icon name, e.g. "database" */
  icon: z.string().trim().max(40).optional(),
  isVisible: z.boolean().default(true),
});

export const skillCreateSchema = skillSchema;
export const skillUpdateSchema = skillSchema;

export type SkillInput = z.infer<typeof skillSchema>;
export type SkillFormInput = z.input<typeof skillSchema>;
