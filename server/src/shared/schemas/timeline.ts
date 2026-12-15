import { z } from "zod";
import { TIMELINE_TYPES } from "../constants";

export const timelineSchema = z.object({
  type: z.enum(TIMELINE_TYPES),
  /** e.g. "2023 — Present" */
  period: z.string().trim().min(1, "Period is required").max(40),
  /** e.g. "Dhaka • Full-Time" */
  locationLabel: z.string().trim().max(60).optional(),
  /** Role or degree */
  title: z.string().trim().min(1, "Title is required").max(120),
  organization: z.string().trim().min(1, "Organization is required").max(120),
  summary: z.string().trim().max(400).optional(),
  highlights: z.array(z.string().trim().min(1).max(200)).max(8).default([]),
  isVisible: z.boolean().default(true),
});

export const timelineCreateSchema = timelineSchema;
export const timelineUpdateSchema = timelineSchema;

export type TimelineInput = z.infer<typeof timelineSchema>;
export type TimelineFormInput = z.input<typeof timelineSchema>;
