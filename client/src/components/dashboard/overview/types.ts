import type { SECTION_KEYS } from "@/shared";
import type { MessageStatus, MessageSubject } from "@/components/dashboard/messages/types";

export type SectionKey = (typeof SECTION_KEYS)[number];

/** `GET /admin/stats/summary` */
export type StatsSummary = {
  projects: { total: number; newThisMonth: number };
  posts: { total: number; published: number };
  videos: { total: number; totalViews: number };
  team: { total: number; active: number };
  messages: { unread: number };
  timeline: { experience: number; education: number };
  sections: { visible: number; total: number; flags: Record<SectionKey | "marquee", boolean> };
  recentMessages: {
    _id: string;
    name: string;
    email: string;
    subject: MessageSubject;
    status: MessageStatus;
    preview: string;
    createdAt: string;
  }[];
};

/** `GET /admin/stats/content-per-month` — one row per month, oldest first. */
export type ContentMonth = { month: string; posts: number; videos: number; projects: number };

export const STATS_SUMMARY_KEY = ["stats", "summary"] as const;
export const CONTENT_PER_MONTH_KEY = ["stats", "content-per-month"] as const;
