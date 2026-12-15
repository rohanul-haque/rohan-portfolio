import { getPostSlugs, getSettings } from "@/lib/api";
import { LINK_SECTION } from "@/lib/site-nav";
import type { SlugEntry } from "@/types/api";
import type { MetadataRoute } from "next";

const STATIC_ROUTES = [
  "/about",
  "/projects",
  "/blog",
  "/videos",
  "/contact",
] as const;

/** Slugs are best-effort: if the API is down the sitemap still lists the static pages. */
async function slugsOrEmpty(
  load: () => Promise<SlugEntry[]>,
): Promise<SlugEntry[]> {
  try {
    return await load();
  } catch {
    return [];
  }
}

/** /sitemap.xml — the static pages plus every published post, built from live data. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, posts] = await Promise.all([
    getSettings(),
    slugsOrEmpty(getPostSlugs),
  ]);
  // A page switched off in the dashboard shows "Coming soon" and is noindex, so it stays out of the sitemap.
  const on = (route: string) =>
    settings.sections[LINK_SECTION[route] ?? "hero"] !== false;
  const base = settings.canonicalUrl.replace(/\/$/, "");

  return [
    { url: `${base}/`, priority: 1 },
    ...STATIC_ROUTES.filter(on).map((route) => ({
      url: `${base}${route}`,
      priority: 0.8,
    })),
    ...(on("/blog") ? posts : []).map(({ slug, updatedAt }) => ({
      url: `${base}/blog/${slug}`,
      lastModified: updatedAt,
      priority: 0.8,
    })),
  ];
}
