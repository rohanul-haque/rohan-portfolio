import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Loading placeholder with the same footprint as PostCard. */
export function PostCardSkeleton() {
  return (
    <Card aria-hidden="true" className="h-full gap-3 bg-background p-4 [--card-spacing:--spacing(4)]">
      <Skeleton className="aspect-video w-full" />
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-4 w-24" />
      </div>
      <Skeleton className="h-6 w-4/5" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <Skeleton className="h-5 w-24" />
    </Card>
  );
}
