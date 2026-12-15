import { z } from "zod";
import { SKILL_CATEGORIES } from "../constants";

export const skillSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(30),
  category: z.enum(SKILL_CATEGORIES),
  /** react-icons component name pasted from react-icons.github.io, e.g. "SiExpress" or "FaHtml5". Empty → generic icon. */
  icon: z
    .string()
    .trim()
    .regex(/^([A-Z][A-Za-z0-9]{2,60})?$/, "Paste a react-icons component name, e.g. SiExpress")
    .optional(),
  /** Icon colour as #RRGGBB. Empty → the theme's text colour. */
  color: z
    .string()
    .trim()
    .regex(/^(#[0-9a-fA-F]{6})?$/, "Use a #RRGGBB colour, e.g. #61DAFB")
    .optional(),
  isVisible: z.boolean().default(true),
});

export const skillCreateSchema = skillSchema;
export const skillUpdateSchema = skillSchema;

export type SkillInput = z.infer<typeof skillSchema>;
export type SkillFormInput = z.input<typeof skillSchema>;
