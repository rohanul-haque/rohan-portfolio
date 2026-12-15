import { z } from "zod";
import { MARQUEE_DIRECTIONS } from "../constants";

export const MARQUEE_MAX_ITEMS = 30;

export const marqueeUpdateSchema = z.object({
  /** Words shown in the strip, in order. */
  items: z.array(z.string().trim().min(1).max(24)).max(MARQUEE_MAX_ITEMS, `At most ${MARQUEE_MAX_ITEMS} items`),
  /** 1 (slowest) – 10 (fastest). */
  speed: z.number({ error: "Pick a speed" }).int().min(1).max(10),
  direction: z.enum(MARQUEE_DIRECTIONS),
  pauseOnHover: z.boolean(),
  /** Printed between items; empty = none. */
  separator: z.string().trim().max(3),
  isVisible: z.boolean(),
});

export type MarqueeUpdateInput = z.infer<typeof marqueeUpdateSchema>;
export type MarqueeFormInput = z.input<typeof marqueeUpdateSchema>;
