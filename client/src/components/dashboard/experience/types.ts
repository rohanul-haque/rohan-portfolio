import type { TimelineFormInput } from "@rohan/shared";

export type TimelineType = "experience" | "education";

/** A timeline document as returned by `GET /admin/timeline`. */
export type AdminTimelineEntry = Omit<TimelineFormInput, "highlights" | "isVisible" | "type"> & {
  _id: string;
  type: TimelineType;
  highlights: string[];
  isVisible: boolean;
  order: number;
};

export type AdminTimeline = Record<TimelineType, AdminTimelineEntry[]>;

export const TIMELINE_QUERY_KEY = ["admin", "timeline"] as const;
