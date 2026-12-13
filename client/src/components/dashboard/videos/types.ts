import type { MediaRefInput, VIDEO_CATEGORIES, VIDEO_PLATFORMS } from "@rohan/shared";

export type VideoPlatform = (typeof VIDEO_PLATFORMS)[number];
export type VideoCategory = (typeof VIDEO_CATEGORIES)[number];

export const PLATFORM_LABELS: Record<VideoPlatform, string> = { youtube: "YouTube", facebook: "Facebook", linkedin: "LinkedIn", instagram: "Instagram", vimeo: "Vimeo", other: "Link" };
export const PLATFORM_COLORS: Record<VideoPlatform, string> = {
  youtube: "bg-accent-pink",
  facebook: "bg-main",
  linkedin: "bg-main",
  instagram: "bg-accent-yellow",
  vimeo: "bg-accent-green",
  other: "bg-background",
};
export const CATEGORY_LABELS: Record<VideoCategory, string> = {
  "nextjs-react": "Next.js & React",
  "mongodb-backend": "MongoDB & Backend",
  "nodejs-systems": "Node.js Systems",
  "ui-tailwind": "UI & Tailwind",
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
  category?: VideoCategory;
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
export const VIDEOS_PAGE_SIZE = 50;

export const videoImage = (v: AdminVideo): string | null => v.thumbnail?.url ?? v.thumbnailUrl ?? null;

export function compactNumber(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1).replace(/\.0$/, "")}k` : String(n);
}
