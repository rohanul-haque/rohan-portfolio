import { Eye } from "lucide-react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { PlatformBadge } from "@/components/video/platform-badge";
import { VideoPlayerDialog } from "@/components/video/video-player-dialog";
import { isBangla, tileColor } from "@/lib/text";
import { cn, formatCompact, formatDate } from "@/lib/utils";
import type { VideoCard as VideoCardData } from "@/types/api";

/** Video tile: thumbnail with platform + duration badges and a play button that opens the player dialog. */
export function VideoCard({ video, showDate = true, as: Heading = "h3" }: { video: VideoCardData; showDate?: boolean; as?: "h2" | "h3" }) {
  const { title, publishedAt, duration, platform, views } = video;
  const thumb = video.thumbnail?.url ?? video.thumbnailUrl;

  return (
    <Card className="h-full gap-2 bg-secondary-background p-2 [--card-spacing:--spacing(2)]">
      <div className={cn("relative aspect-video overflow-hidden rounded-base border-2 border-border", !thumb && tileColor(title))}>
        {thumb ? (
          <Image
            src={thumb}
            alt={video.thumbnail?.alt || `${title} thumbnail`}
            fill
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 100vw"
            className="object-cover"
          />
        ) : (
          <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-heading text-5xl text-main-foreground">
            {Array.from(title)[0]?.toUpperCase()}
          </span>
        )}
        <PlatformBadge platform={platform} className="absolute top-2 left-2" />
        {duration ? (
          <span className="absolute right-2 bottom-2 rounded-base bg-border px-2 py-0.5 font-mono text-xs font-bold text-main">{duration}</span>
        ) : null}
        <VideoPlayerDialog title={title} description={video.description} url={video.url} embedUrl={video.embedUrl} platform={platform} isReel={video.isReel} />
      </div>
      <div className="min-w-0">
        <Heading className={cn("truncate font-bold", isBangla(title) ? "font-bangla" : "font-heading")} title={title}>
          {title}
        </Heading>
        {showDate || views > 0 ? (
          <div className="flex flex-wrap items-center gap-x-3 font-mono text-xs text-muted-foreground">
            {views > 0 ? (
              <span className="inline-flex items-center gap-1">
                <Eye aria-hidden="true" className="size-4" />
                <span className="sr-only">Views:</span>
                {formatCompact(views)}
              </span>
            ) : null}
            {showDate ? <time dateTime={publishedAt}>{formatDate(publishedAt)}</time> : null}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
