import { z } from "zod";
import { TIMELINE_TYPES } from "../constants";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const timelineSchema = z
  .object({
    type: z.enum(TIMELINE_TYPES),
    /** First day, "YYYY-MM-DD". */
    startDate: z.string().regex(DATE, "Pick a start date"),
    /** Last day, "YYYY-MM-DD". Empty / null = still ongoing ("Present"). */
    endDate: z.string().regex(DATE, "Pick an end date").nullable().optional(),
    /** e.g. "Dhaka • Full-Time" */
    locationLabel: z.string().trim().max(60).optional(),
    /** Role or degree */
    title: z.string().trim().min(1, "Title is required").max(120),
    organization: z.string().trim().min(1, "Organization is required").max(120),
    summary: z.string().trim().max(400).optional(),
    highlights: z.array(z.string().trim().min(1).max(200)).max(8).default([]),
    isVisible: z.boolean().default(true),
  })
  .refine((v) => !v.endDate || v.endDate >= v.startDate, { message: "End date must be after the start date", path: ["endDate"] });

export const timelineCreateSchema = timelineSchema;
export const timelineUpdateSchema = timelineSchema;

export type TimelineInput = z.infer<typeof timelineSchema>;
export type TimelineFormInput = z.input<typeof timelineSchema>;
