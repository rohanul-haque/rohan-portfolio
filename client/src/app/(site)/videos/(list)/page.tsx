import { ComingSoon } from "@/components/site/section-notice";
import { VIDEO_PLATFORMS } from "@/shared";
import { VideoOff } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { EmptyState } from "@/components/site/empty-state";
import { LinkPagination } from "@/components/site/link-pagination";
import { PageHeader } from "@/components/site/page-header";
import { VideoCard } from "@/components/video/video-card";
import { Button } from "@/components/ui/button";
import { getSettings, getVideos } from "@/lib/api";
import { firstParam, pageParam } from "@/lib/list-url";
import { buildPageMetadata, buildVideosGraph } from "@/lib/seo";
import type { Metadata } from "next";
import VideosLoading from "./loading";

const PAGE_SIZE = 12;
const DEFAULTS = { page: 1 };
const SUBTITLE = "Tutorials, walkthroughs, and engineering talks.";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Reads and validates the URL: unknown values fall back to the defaults instead of reaching the API. */
function readFilters(sp: Record<string, string | string[] | undefined>) {
  const platform = firstParam(sp.platform);
  return {
    platform: (VIDEO_PLATFORMS as readonly string[]).includes(platform) ? platform : "",
    page: pageParam(sp.page),
  };
}

/** Static on purpose (see the blog list): filtered URLs are marked noindex by `proxy.ts`. */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildPageMetadata({
    settings,
    title: "Videos",
    description: `${SUBTITLE} Videos by ${settings.siteName}.`,
    path: "/videos",
    noindex: settings.sections.videos === false,
  });
}

async function VideosList({ searchParams }: { searchParams: SearchParams }) {
  const filters = readFilters(await searchParams);
  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE) });
  if (filters.platform) query.set("platform", filters.platform);
  const [result, settings] = await Promise.all([getVideos(query.toString()), getSettings()]);
  const filtered = Boolean(filters.platform || filters.page > 1);
  if (settings.sections.videos === false) return <ComingSoon page="Videos" />;
  const { items, meta } = result;

  return (
    <>
      {items.length > 0 ? <JsonLd data={buildVideosGraph(settings, items)} /> : null}
      <PageHeader title="Videos" breadcrumb={[{ label: "Home", href: "/" }, { label: "Videos" }]} />
      <section className="py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 md:px-6">
          {items.length === 0 ? (
            <EmptyState
              icon={VideoOff}
              title={filtered ? "No videos here" : "No videos found"}
              description={filtered ? "Try going back to the first page." : "Nothing has been added here yet. Please check back soon."}
              action={
                filtered ? (
                  <Button nativeButton={false} render={<Link href="/videos" />}>
                    Reset Filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <ul className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((video) => (
                <li key={video.url} className="min-w-0">
                  <VideoCard video={video} as="h2" />
                </li>
              ))}
            </ul>
          )}

          <LinkPagination basePath="/videos" params={{ platform: filters.platform }} defaults={DEFAULTS} page={meta.page} totalPages={meta.totalPages} />
        </div>
      </section>
    </>
  );
}

/** /videos — page (and an optional `platform`) live in the URL; players load only when a play button is clicked. */
export default function VideosPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<VideosLoading />}>
      <VideosList searchParams={searchParams} />
    </Suspense>
  );
}
