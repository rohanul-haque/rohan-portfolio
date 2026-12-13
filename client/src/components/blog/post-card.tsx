import { Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SourceBadge } from "@/components/blog/source-badge";
import { Card } from "@/components/ui/card";
import { isBangla, tileColor } from "@/lib/text";
import { cn, formatCompact, formatDate } from "@/lib/utils";
import type { PostCard as PostCardData } from "@/types/api";

/** Blog tile: cover or letter tile, source, views, date, title, two-line excerpt and a read link. */
export function PostCard({ post }: { post: PostCardData }) {
  const { title, slug, excerpt, coverImage, source, views, publishedAt, language } = post;
  const bangla = language === "bn" || isBangla(title);
  const href = `/blog/${slug}`;

  return (
    <Card className="h-full justify-between gap-3 bg-background p-4 [--card-spacing:--spacing(4)]">
      <div className="flex min-w-0 flex-col gap-2">
        <div className={cn("relative aspect-video overflow-hidden rounded-base border-2 border-border", !coverImage && tileColor(title))}>
          {coverImage ? (
            <Image src={coverImage.url} alt={coverImage.alt || title} fill sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 100vw" className="object-cover" />
          ) : (
            <span
              aria-hidden="true"
              className={cn("absolute inset-0 flex items-center justify-center text-6xl font-bold text-main-foreground", bangla ? "font-bangla" : "font-heading")}
            >
              {Array.from(title)[0]?.toUpperCase()}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <SourceBadge source={source} />
          <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Eye aria-hidden="true" className="size-4" />
              <span className="sr-only">Views:</span>
              {formatCompact(views)}
            </span>
            <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
          </div>
        </div>
        <h3 className={cn("truncate text-[22px]/7", bangla ? "font-bangla font-bold" : "font-heading")} lang={bangla ? "bn" : undefined} title={title}>
          <Link href={href} className="hover:underline">
            {title}
          </Link>
        </h3>
        <p className={cn("line-clamp-2 text-muted-foreground", isBangla(excerpt) && "font-bangla")}>{excerpt}</p>
      </div>
      <Link href={href} className="w-fit font-bold underline decoration-2 underline-offset-4">
        Read more →
      </Link>
    </Card>
  );
}
