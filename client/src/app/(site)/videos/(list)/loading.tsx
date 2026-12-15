import { PageHeader } from "@/components/site/page-header";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function VideosLoading() {
  return (
    <>
      <PageHeader title="Videos" breadcrumb={[{ label: "Home", href: "/" }, { label: "Videos" }]} />
      <section className="py-16 md:py-24" aria-busy="true">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-6 px-4 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Card key={i} aria-hidden="true" className="gap-2 bg-secondary-background p-2 [--card-spacing:--spacing(2)]">
              <Skeleton className="aspect-video w-full" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-24" />
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
