import type { MediaRefInput, VIDEO_PLATFORMS } from "@/shared";

export type VideoPlatform = (typeof VIDEO_PLATFORMS)[number];

export const PLATFORM_LABELS: Record<VideoPlatform, string> = { youtube: "YouTube", facebook: "Facebook", linkedin: "LinkedIn", instagram: "Instagram", vimeo: "Vimeo", other: "Link" };
export const PLATFORM_COLORS: Record<VideoPlatform, string> = {
  youtube: "bg-accent-pink",
  facebook: "bg-main",
  linkedin: "bg-main",
  instagram: "bg-accent-yellow",
  vimeo: "bg-accent-green",
  other: "bg-background",
};

/** A video as returned by `GET /admin/videos`. */
export type AdminVideo = {
  _id: string;
  title: string;
  description?: string;
  url: string;
  platform: VideoPlatform;
  embedUrl?: string;
  thumbnail?: (MediaRefInput & { publicId: string }) | null;
  thumbnailUrl?: string;
  duration?: string;
  category?: string;
  isReel: boolean;
  featured: boolean;
  featuredOrder?: number;
  status: "draft" | "published";
  publishedAt?: string | null;
  views: number;
};

export type AdminVideosMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  counts: { all: number; published: number; featured: number; draft: number };
};

export type AdminVideosPage = { items: AdminVideo[]; meta: AdminVideosMeta };

export const VIDEOS_QUERY_KEY = ["admin", "videos"] as const;
export const VIDEOS_PAGE_SIZE = 12;

/** What `POST /admin/videos/metadata` finds out from a link. */
export type VideoLookup = { platform: VideoPlatform; isReel: boolean; title?: string; description?: string; thumbnailUrl?: string; duration?: string; views?: number };

export const videoImage = (v: AdminVideo): string | null => v.thumbnail?.url ?? v.thumbnailUrl ?? null;

export function compactNumber(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1).replace(/\.0$/, "")}k` : String(n);
}
