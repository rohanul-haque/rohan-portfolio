import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/api";

/** /robots.txt — everything public is crawlable; the dashboard and API are not. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = (await getSettings()).canonicalUrl.replace(/\/$/, "");
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/api"] },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
