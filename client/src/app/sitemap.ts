import type { MetadataRoute } from "next";
import { getPostSlugs, getProjectSlugs, getSettings } from "@/lib/api";
import type { SlugEntry } from "@/types/api";

const STATIC_ROUTES = ["/about", "/projects", "/blog", "/videos", "/contact"] as const;

/** Slugs are best-effort: if the API is down the sitemap still lists the static pages. */
async function slugsOrEmpty(load: () => Promise<SlugEntry[]>): Promise<SlugEntry[]> {
  try {
    return await load();
  } catch {
    return [];
  }
}

/** /sitemap.xml — the static pages plus every published project and post, built from live data. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, projects, posts] = await Promise.all([getSettings(), slugsOrEmpty(getProjectSlugs), slugsOrEmpty(getPostSlugs)]);
  const base = settings.canonicalUrl.replace(/\/$/, "");

  return [
    { url: `${base}/`, priority: 1 },
    ...STATIC_ROUTES.map((route) => ({ url: `${base}${route}`, priority: 0.8 })),
    ...projects.map(({ slug, updatedAt }) => ({ url: `${base}/projects/${slug}`, lastModified: updatedAt, priority: 0.8 })),
    ...posts.map(({ slug, updatedAt }) => ({ url: `${base}/blog/${slug}`, lastModified: updatedAt, priority: 0.8 })),
  ];
}
