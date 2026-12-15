import { z } from "zod";
import { COUNTER_COLORS, COUNTER_SOURCES, COUNTER_SUFFIXES } from "../constants";

export const counterSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(30),
  value: z.number().min(0).max(1_000_000_000),
  suffix: z.enum(COUNTER_SUFFIXES).default(""),
  icon: z.string().trim().max(40).optional(),
  autoSource: z.enum(COUNTER_SOURCES).nullable().optional(),
  color: z.enum(COUNTER_COLORS).default("main"),
  isVisible: z.boolean().default(true),
});

export const counterCreateSchema = counterSchema;
export const counterUpdateSchema = counterSchema;

export type CounterInput = z.infer<typeof counterSchema>;
export type CounterFormInput = z.input<typeof counterSchema>;
