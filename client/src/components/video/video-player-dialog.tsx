"use client";

import { ExternalLink, Play } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PLATFORMS } from "@/components/video/platform-badge";
import { cn } from "@/lib/utils";
import type { VideoCard } from "@/types/api";

type Props = Pick<VideoCard, "title" | "description" | "url" | "embedUrl" | "platform" | "isReel">;

/** YouTube gets autoplay once the viewer has asked to play; other platforms keep their own defaults. */
function playerSrc(embedUrl: string, platform: Props["platform"]): string {
  if (platform !== "youtube") return embedUrl;
  const u = new URL(embedUrl);
  u.searchParams.set("autoplay", "1");
  return u.toString();
}

const PLAY_BUTTON = "absolute inset-0 m-auto size-12 bg-border text-main shadow-none! hover:shadow-none!";

/**
 * Play button + player dialog. The iframe is only mounted while the dialog is open, so nothing
 * third-party loads until the viewer clicks; closing (Esc, ✕, backdrop) unmounts it and stops playback.
 * Without an embeddable URL the button simply opens the original link in a new tab.
 */
export function VideoPlayerDialog({ title, description, url, embedUrl, platform, isReel }: Props) {
  const { label } = PLATFORMS[platform];
  const popupRef = useRef<HTMLDivElement>(null);

  if (!embedUrl) {
    return (
      <Button
        size="icon-lg"
        nativeButton={false}
        className={PLAY_BUTTON}
        aria-label={`Watch ${title} on ${label} (opens in a new tab)`}
        render={<a href={url} target="_blank" rel="noopener noreferrer" />}
      >
        <Play aria-hidden="true" className="fill-current" />
      </Button>
    );
  }

  return (
    <Dialog>
      <DialogTrigger render={<Button size="icon-lg" className={PLAY_BUTTON} aria-label={`Play ${title}`} />}>
        <Play aria-hidden="true" className="fill-current" />
      </DialogTrigger>
      <DialogContent
        ref={popupRef}
        // Focus the dialog itself, not the iframe: keys (Esc) would otherwise go to the third-party player.
        initialFocus={popupRef}
        className={cn("gap-3 p-4 sm:max-w-3xl", isReel && "sm:max-w-sm")}
      >
        <DialogTitle className="pr-8 leading-snug">{title}</DialogTitle>
        <DialogDescription className={description ? "line-clamp-2 text-muted-foreground" : "sr-only"}>
          {description ?? `${label} video player`}
        </DialogDescription>
        <div className={cn("overflow-hidden rounded-base border-2 border-border bg-secondary-background", isReel ? "mx-auto aspect-[9/16] max-h-[70vh]" : "aspect-video w-full")}>
          <iframe
            src={playerSrc(embedUrl, platform)}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="size-full"
          />
        </div>
        <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-1 font-bold underline decoration-2 underline-offset-4">
          Watch on {label}
          <ExternalLink aria-hidden="true" className="size-4" />
        </a>
      </DialogContent>
    </Dialog>
  );
}
