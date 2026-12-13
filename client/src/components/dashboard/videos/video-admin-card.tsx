"use client";

import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { compactNumber, CATEGORY_LABELS, PLATFORM_COLORS, PLATFORM_LABELS, videoImage, type AdminVideo } from "@/components/dashboard/videos/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const CHIP = "rounded-base border border-border px-2 py-0.5 text-xs font-bold text-main-foreground";

type Props = { video: AdminVideo; onEdit: () => void; onDelete: () => void };

export function VideoAdminCard({ video, onEdit, onDelete }: Props) {
  const image = videoImage(video);
  const published = video.status === "published";
  const meta = [video.category ? CATEGORY_LABELS[video.category] : null, `${compactNumber(video.views)} views`].filter(Boolean).join(" • ");

  return (
    <Card className="h-full justify-between gap-4 bg-secondary-background p-4 [--card-spacing:--spacing(4)]">
      <div className="flex flex-col gap-2">
        <div className="relative aspect-video w-full overflow-hidden rounded-base border-2 border-border bg-background">
          {image ? <Image src={image} alt="" fill unoptimized sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw" className="object-cover" /> : null}
        </div>
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className={cn(CHIP, PLATFORM_COLORS[video.platform])}>
            {PLATFORM_LABELS[video.platform]}
            {video.duration ? ` • ${video.duration}` : ""}
          </span>
          <span className={cn(CHIP, published ? "bg-accent-green" : "bg-accent-yellow")}>{published ? "Published" : "Draft"}</span>
        </div>
        <h2 className="mt-1 font-heading text-lg/snug font-bold">{video.title}</h2>
        <p className="text-sm text-muted-foreground">{meta}</p>
      </div>
      <div className="flex items-center justify-between gap-2 border-t-2 border-border pt-3">
        <span className="rounded-base border border-border bg-background px-2 py-0.5 font-mono text-xs font-bold whitespace-nowrap">{video.featured ? `Featured #${(video.featuredOrder ?? 0) + 1}` : "Not featured"}</span>
        <div className="flex items-center gap-1">
          <Button type="button" variant="neutral" className="h-11 bg-background px-2 text-xs" onClick={onEdit}>
            <Pencil aria-hidden="true" className="size-4" />
            Edit
          </Button>
          {published ? (
            <Button variant="neutral" size="icon-lg" className="bg-background" aria-label={`Open ${video.title} on the site`} render={<Link href="/videos" target="_blank" />}>
              <ExternalLink aria-hidden="true" />
            </Button>
          ) : (
            <Button variant="neutral" size="icon-lg" className="bg-background" disabled aria-label={`${video.title} is a draft and is not public yet`}>
              <ExternalLink aria-hidden="true" />
            </Button>
          )}
          <Button type="button" size="icon-lg" className="bg-accent-pink text-main-foreground" aria-label={`Delete ${video.title}`} onClick={onDelete}>
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
