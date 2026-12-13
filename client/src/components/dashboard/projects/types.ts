import type { MediaRefInput, PROJECT_CATEGORIES } from "@rohan/shared";

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ProjectCategory, string> = { fullstack: "Full Stack", frontend: "Frontend", backend: "Backend" };

/** A project row as returned by `GET /admin/projects`. */
export type AdminProject = {
  _id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  summary: string;
  techStack: string[];
  coverImage?: (MediaRefInput & { publicId: string }) | null;
  featured: boolean;
  status: "draft" | "published";
  order: number;
};

export type AdminProjectsMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  counts: { all: number; published: number; featured: number; draft: number };
};

export type AdminProjectsPage = { items: AdminProject[]; meta: AdminProjectsMeta };

export const PROJECTS_QUERY_KEY = ["admin", "projects"] as const;
export const PROJECTS_PAGE_SIZE = 50;
