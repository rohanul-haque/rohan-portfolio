import { z } from "zod";

export const contentPerMonthQuery = z.object({
  months: z.coerce.number().int().min(1).max(24).default(6),
});
export type ContentPerMonthQuery = z.infer<typeof contentPerMonthQuery>;
