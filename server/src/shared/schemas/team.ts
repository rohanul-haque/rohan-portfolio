import { z } from "zod";
import { mediaRefSchema, urlOrEmpty } from "./common";

export const teamMemberSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  role: z.string().trim().min(1, "Role is required").max(40),
  bio: z.string().trim().max(140).optional(),
  photo: mediaRefSchema.nullable().optional(),
  socials: z
    .object({
      facebook: urlOrEmpty,
      linkedin: urlOrEmpty,
      github: urlOrEmpty,
    })
    .default({}),
  /** "Active Status" — hidden members are not shown on the public site. */
  isVisible: z.boolean().default(true),
});

export const teamCreateSchema = teamMemberSchema;
export const teamUpdateSchema = teamMemberSchema;

export type TeamMemberInput = z.infer<typeof teamMemberSchema>;
export type TeamMemberFormInput = z.input<typeof teamMemberSchema>;
