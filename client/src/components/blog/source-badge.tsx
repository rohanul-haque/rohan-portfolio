import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PostCard } from "@/types/api";

const SOURCES: Record<PostCard["source"], { label: string; className: string }> = {
  linkedin: { label: "LinkedIn", className: "bg-main" },
  facebook: { label: "Facebook", className: "bg-accent-green" },
  original: { label: "Original", className: "bg-accent-yellow" },
};

/** Where a post was first published, colour-coded per source. */
export function SourceBadge({ source, className }: { source: PostCard["source"]; className?: string }) {
  const { label, className: color } = SOURCES[source];
  return <Badge className={cn("text-main-foreground", color, className)}>{label}</Badge>;
}
