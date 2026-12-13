import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { VideoCard } from "@/types/api";

export const PLATFORMS: Record<VideoCard["platform"], { label: string; className: string }> = {
  youtube: { label: "YouTube", className: "bg-accent-pink" },
  linkedin: { label: "LinkedIn", className: "bg-main" },
  facebook: { label: "Facebook", className: "bg-accent-yellow" },
  instagram: { label: "Instagram", className: "bg-accent-green" },
  vimeo: { label: "Vimeo", className: "bg-main" },
  other: { label: "Video", className: "bg-secondary-background" },
};

/** Platform label, colour-coded. */
export function PlatformBadge({ platform, className }: { platform: VideoCard["platform"]; className?: string }) {
  const { label, className: color } = PLATFORMS[platform];
  return <Badge className={cn("px-2 font-bold text-main-foreground", color, className)}>{label}</Badge>;
}
