import type { TimelineFormInput } from "@/shared";

export type TimelineType = "experience" | "education";

/** A timeline document as returned by `GET /admin/timeline`. */
export type AdminTimelineEntry = Omit<TimelineFormInput, "highlights" | "isVisible" | "type" | "startDate"> & {
  _id: string;
  /** Text shown on the public site, derived from the dates by the server. */
  period: string;
  /** Missing on entries created before dates existed. */
  startDate?: string;
  type: TimelineType;
  highlights: string[];
  isVisible: boolean;
  order: number;
};

export type AdminTimeline = Record<TimelineType, AdminTimelineEntry[]>;

export const TIMELINE_QUERY_KEY = ["admin", "timeline"] as const;
