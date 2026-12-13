import type { MediaRefInput, POST_SOURCES } from "@rohan/shared";

export type PostSource = (typeof POST_SOURCES)[number];

export const SOURCE_LABELS: Record<PostSource, string> = { original: "Original", linkedin: "LinkedIn", facebook: "Facebook" };

/** A post as returned by `GET /admin/posts` (the list omits `contentHtml`). */
export type AdminPost = {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  contentHtml?: string;
  coverImage?: (MediaRefInput & { publicId: string }) | null;
  source: PostSource;
  originalUrl?: string;
  tags: string[];
  readingTime: number;
  share?: { facebook?: boolean; instagram?: boolean; linkedin?: boolean };
  featured: boolean;
  status: "draft" | "published";
  publishedAt?: string | null;
  views: number;
  seo?: { title?: string; description?: string; noindex?: boolean };
};

export type AdminPostsMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  counts: { all: number; published: number; featured: number; draft: number };
};

export type AdminPostsPage = { items: AdminPost[]; meta: AdminPostsMeta };

export const POSTS_QUERY_KEY = ["admin", "posts"] as const;
export const POSTS_PAGE_SIZE = 50;
