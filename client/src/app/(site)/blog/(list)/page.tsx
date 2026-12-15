import { ComingSoon } from "@/components/site/section-notice";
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
import { firstParam, pageParam } from "@/lib/list-url";
import { buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import BlogLoading from "./loading";

const PAGE_SIZE = 12;
const DEFAULTS = { page: 1 };
const SUBTITLE = "Notes on web development, career and learning";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Reads and validates the URL: unknown values fall back to the defaults instead of reaching the API. */
function readFilters(sp: Record<string, string | string[] | undefined>) {
  return {
    q: firstParam(sp.q).slice(0, 100),
    tag: firstParam(sp.tag).slice(0, 30),
    page: pageParam(sp.page),
  };
}

/**
 * Static on purpose: reading `searchParams` here makes Next stream the metadata into <body>, which hides the
 * description from crawlers. Filtered/searched URLs get `X-Robots-Tag: noindex` from `proxy.ts` instead.
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildPageMetadata({
    settings,
    title: "Blog",
    description: `${SUBTITLE}. Articles by ${settings.siteName}.`,
    path: "/blog",
    noindex: settings.sections.blog === false,
  });
}

async function BlogList({ searchParams }: { searchParams: SearchParams }) {
  const filters = readFilters(await searchParams);
  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE) });
  if (filters.q) query.set("q", filters.q);
  if (filters.tag) query.set("tag", filters.tag);
  const filtered = Boolean(filters.q || filters.tag || filters.page > 1);
  const [{ featured, items, meta }, settings] = await Promise.all([getPosts(query.toString()), getSettings()]);
  if (settings.sections.blog === false) return <ComingSoon page="Blog" />;

  return (
    <>
      <PageHeader title="Blog" breadcrumb={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
      <section className="py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 md:px-6">
          <ListToolbar
            basePath="/blog"
            searchLabel="Search articles"
            searchPlaceholder="Search articles..."
            q={filters.q}
            defaults={DEFAULTS}
          />

          {featured ? <FeaturedPostCard post={featured} /> : null}

          {items.length === 0 && !featured ? (
            <EmptyState
              icon={SearchX}
              title={filtered ? "No articles match this filter" : "No articles found"}
              description={filtered ? "Try clearing your search or switching back to All." : "Nothing has been added here yet. Please check back soon."}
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
              {items.map((post, index) => (
                <li key={post.slug} className="min-w-0">
                  <PostCard post={post} as="h2" priority={!featured && index === 0} />
                </li>
              ))}
            </ul>
          )}

          <LinkPagination
            basePath="/blog"
            params={{ q: filters.q, tag: filters.tag }}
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
