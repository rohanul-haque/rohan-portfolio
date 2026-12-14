import { POST_SOURCES } from "@rohan/shared";
import { SearchX } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { FeaturedPostCard } from "@/components/blog/featured-post-card";
import { PostCard } from "@/components/blog/post-card";
import { EmptyState } from "@/components/site/empty-state";
import { LinkPagination } from "@/components/site/link-pagination";
import { ListToolbar } from "@/components/site/list-toolbar";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { getPosts, getSettings } from "@/lib/api";
import { firstParam, listHref, pageParam } from "@/lib/list-url";
import { samplePosts } from "@/lib/sample-content";
import { DEFAULT_OG_IMAGE, absoluteUrl } from "@/lib/seo";
import type { Metadata } from "next";
import BlogLoading from "./loading";

const PAGE_SIZE = 12;
const SOURCES = [
  { value: "", label: "All" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "facebook", label: "Facebook" },
  { value: "original", label: "Original" },
];
const DEFAULTS = { page: 1 };
const SUBTITLE = "Notes on web development, career and learning";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Reads and validates the URL: unknown values fall back to the defaults instead of reaching the API. */
function readFilters(sp: Record<string, string | string[] | undefined>) {
  const source = firstParam(sp.source);
  return {
    q: firstParam(sp.q).slice(0, 100),
    source: (POST_SOURCES as readonly string[]).includes(source) ? source : "",
    tag: firstParam(sp.tag).slice(0, 30),
    page: pageParam(sp.page),
  };
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { page } = readFilters(await searchParams);
  const settings = await getSettings();
  const canonical = listHref("/blog", { page }, DEFAULTS);
  return {
    title: "Blog",
    description: `${SUBTITLE}. Articles by ${settings.siteName}.`,
    alternates: { canonical },
    openGraph: { title: `Blog | ${settings.siteName}`, description: SUBTITLE, url: absoluteUrl(settings, canonical), images: [DEFAULT_OG_IMAGE] },
  };
}

async function BlogList({ searchParams }: { searchParams: SearchParams }) {
  const filters = readFilters(await searchParams);
  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE) });
  if (filters.q) query.set("q", filters.q);
  if (filters.source) query.set("source", filters.source);
  if (filters.tag) query.set("tag", filters.tag);
  const filtered = Boolean(filters.q || filters.source || filters.tag || filters.page > 1);
  const page = await getPosts(query.toString());
  // Placeholder articles until the dashboard has published posts (same slugs as the article page's fallback).
  const useSamples = page.meta.total === 0 && !page.featured && !filtered;
  const { featured, items, meta } = useSamples
    ? {
        featured: samplePosts.find((p) => p.featured) ?? null,
        items: samplePosts.filter((p) => !p.featured),
        meta: { ...page.meta, total: samplePosts.length },
      }
    : page;

  return (
    <>
      <PageHeader title="Blog" subtitle={SUBTITLE} />
      <section className="py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 md:px-6">
          <ListToolbar
            basePath="/blog"
            searchLabel="Search articles"
            searchPlaceholder="Search articles..."
            q={filters.q}
            categories={SOURCES}
            category={filters.source}
            categoryParam="source"
            defaults={DEFAULTS}
          />

          {featured ? <FeaturedPostCard post={featured} /> : null}

          {items.length === 0 && !featured ? (
            <EmptyState
              icon={SearchX}
              title={filtered ? "No articles match this filter" : "No articles yet"}
              description={filtered ? "Try clearing your search or switching back to All." : "Articles will show up here once they are published."}
              action={
                filtered ? (
                  <Button nativeButton={false} render={<Link href="/blog" />}>
                    Reset Filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <ul className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((post) => (
                <li key={post.slug} className="min-w-0">
                  <PostCard post={post} />
                </li>
              ))}
            </ul>
          )}

          <LinkPagination
            basePath="/blog"
            params={{ q: filters.q, source: filters.source, tag: filters.tag }}
            defaults={DEFAULTS}
            page={meta.page}
            totalPages={meta.totalPages}
          />
        </div>
      </section>
    </>
  );
}

/** /blog — search, source, tag and page live in the URL and are rendered on the server. */
export default function BlogPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<BlogLoading />}>
      <BlogList searchParams={searchParams} />
    </Suspense>
  );
}
