import { Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SourceBadge } from "@/components/blog/source-badge";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Card } from "@/components/ui/card";
import { isBangla, tileColor } from "@/lib/text";
import { cn, formatCompact, formatDate } from "@/lib/utils";
import type { PostCard as PostCardData } from "@/types/api";

/** Wide featured post: cover left, text right, with reading time. */
export function FeaturedPostCard({ post }: { post: PostCardData }) {
  const { title, slug, excerpt, coverImage, source, views, publishedAt, readingTime, language } = post;
  const bangla = language === "bn" || isBangla(title);
  const href = `/blog/${slug}`;

  return (
    <Card className="relative grid grid-cols-1 items-center gap-6 bg-secondary-background p-6 [--card-spacing:--spacing(6)] lg:grid-cols-12">
      <StickerBadge color="yellow" rotate={-2} className="absolute -top-3 left-6 z-10">
        Featured ✱
      </StickerBadge>
      <div className={cn("relative aspect-video overflow-hidden rounded-base border-2 border-border lg:col-span-5", !coverImage && tileColor(title))}>
        {coverImage ? (
          <Image src={coverImage.url} alt={coverImage.alt || title} fill sizes="(min-width: 1024px) 480px, 100vw" className="object-cover" />
        ) : (
          <span aria-hidden="true" className={cn("absolute inset-0 flex items-center justify-center text-8xl font-bold text-main-foreground", bangla ? "font-bangla" : "font-heading")}>
            {Array.from(title)[0]?.toUpperCase()}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-3 lg:col-span-7">
        <div className="flex flex-wrap items-center gap-3 font-mono text-sm text-muted-foreground">
          <SourceBadge source={source} />
          <span className="inline-flex items-center gap-1">
            <Eye aria-hidden="true" className="size-4" />
            <span className="sr-only">Views:</span>
            {formatCompact(views)}
          </span>
          <span>
            <time dateTime={publishedAt}>{formatDate(publishedAt)}</time> • {readingTime} min read
          </span>
        </div>
        <h2 className={cn("text-2xl md:text-3xl", bangla ? "font-bangla font-bold" : "font-heading")} lang={bangla ? "bn" : undefined}>
          <Link href={href} className="hover:underline">
            {title}
          </Link>
        </h2>
        <p className={cn("line-clamp-3 text-muted-foreground", isBangla(excerpt) && "font-bangla")}>{excerpt}</p>
        <Link href={href} className="w-fit font-bold underline decoration-2 underline-offset-4">
          Read article →
        </Link>
      </div>
    </Card>
  );
}
