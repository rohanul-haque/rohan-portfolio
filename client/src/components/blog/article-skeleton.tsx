import { PageHeader } from "@/components/site/page-header";
import { Skeleton } from "@/components/ui/skeleton";

/** Shown while a blog article loads: the same banner as the real page, then title, meta row, cover and text lines. */
export function ArticleSkeleton() {
  return (
    <>
      <PageHeader
        title="Blog Article Details"
        titleAs="p"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: "Loading…" }]}
        backHref="/blog"
        backLabel="Back to Blog"
      />
      <section className="py-12 md:py-20" aria-busy="true">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 md:px-6">
          <Skeleton className="h-10 w-full max-w-2xl md:h-14" />
          <Skeleton className="h-6 w-80 max-w-full" />
          <Skeleton className="aspect-video max-h-[480px] w-full" />
          <div className="flex flex-col gap-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-5 w-full" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
