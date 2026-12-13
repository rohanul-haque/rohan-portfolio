import { publicEnv } from "@/lib/env";
import type {
  AboutData,
  ApiEnvelope,
  HomeData,
  Paginated,
  PostCard,
  PostDetail,
  PostsPage,
  ProjectCard,
  ProjectDetail,
  Settings,
  SlugEntry,
  VideoCard,
} from "@/types/api";
import { notFound } from "next/navigation";
import { cache } from "react";
import "server-only";

const ONE_HOUR = 3600;

/**
 * GET `{API}/public{path}` with cache tags. The server calls `/api/revalidate` after every dashboard
 * write, so `revalidate` is only a safety net. 404 → `notFound()`; any other failure throws.
 */
async function request<T>(
  path: string,
  tags: string[],
  revalidate: number,
): Promise<ApiEnvelope<T>> {
  const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/public${path}`, {
    next: { tags, revalidate },
  });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return (await res.json()) as ApiEnvelope<T>;
}

async function api<T>(
  path: string,
  tags: string[],
  revalidate = ONE_HOUR,
): Promise<T> {
  return (await request<T>(path, tags, revalidate)).data;
}

/** List endpoints put the paging info next to `data`; return both as `{ items, meta }`. */
async function apiPage<T>(
  path: string,
  tags: string[],
  revalidate = ONE_HOUR,
): Promise<Paginated<T>> {
  const { data, meta } = await request<T[]>(path, tags, revalidate);
  if (!meta) throw new Error(`API ${path} → missing meta`);
  return { items: data, meta };
}

const withQuery = (path: string, qs: string) =>
  qs ? `${path}?${qs.replace(/^\?/, "")}` : path;

// React.cache: the layout, generateMetadata and the page share one call per render.
export const getSettings = cache(() =>
  api<Settings>("/settings", ["settings"]),
);
export const getHome = () => api<HomeData>("/home", ["home", "settings"]);
export const getAbout = () =>
  api<AboutData>("/about", ["about", "timeline", "team", "skills", "settings"]);

export const getProjects = (qs = "") =>
  apiPage<ProjectCard>(withQuery("/projects", qs), ["projects"]);
export const getProject = (slug: string) =>
  api<ProjectDetail>(`/projects/${encodeURIComponent(slug)}`, [
    "projects",
    `project:${slug}`,
  ]);
export const getProjectSlugs = () =>
  api<SlugEntry[]>("/projects/slugs", ["projects"]);

export async function getPosts(qs = ""): Promise<PostsPage> {
  const { data, meta } = await request<{
    featured: PostCard | null;
    items: PostCard[];
  }>(withQuery("/posts", qs), ["posts"], ONE_HOUR);
  if (!meta) throw new Error("API /posts → missing meta");
  return { featured: data.featured, items: data.items, meta };
}
export const getPost = (slug: string) =>
  api<PostDetail>(`/posts/${encodeURIComponent(slug)}`, [
    "posts",
    `post:${slug}`,
  ]);
export const getPostSlugs = () => api<SlugEntry[]>("/posts/slugs", ["posts"]);

export const getVideos = (qs = "") =>
  apiPage<VideoCard>(withQuery("/videos", qs), ["videos"]);
