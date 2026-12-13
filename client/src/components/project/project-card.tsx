import Image from "next/image";
import Link from "next/link";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ProjectCard as ProjectCardData } from "@/types/api";

/** Project tile: cover (or first-letter fallback), title link, summary, up to 3 tech badges and Live / GitHub buttons. */
export function ProjectCard({ project }: { project: ProjectCardData }) {
  const { title, slug, summary, techStack, coverImage, liveUrl, repoUrl, featured } = project;

  return (
    <Card className="relative h-full justify-between gap-4 bg-background p-4 [--card-spacing:--spacing(4)]">
      {featured ? (
        <StickerBadge color="yellow" rotate={2} className="absolute -top-3 right-3 z-10">
          Featured ✱
        </StickerBadge>
      ) : null}

      <div className="flex min-w-0 flex-col gap-2">
        <div className="relative aspect-video overflow-hidden rounded-base border-2 border-border bg-main">
          {coverImage ? (
            <Image
              src={coverImage.url}
              alt={coverImage.alt || `${title} screenshot`}
              fill
              sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 100vw"
              className="object-cover"
            />
          ) : (
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-heading text-5xl text-main-foreground">
              {title.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <h3 className="truncate font-heading text-[22px]/7" title={title}>
          <Link href={`/projects/${slug}`} className="rounded-base hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
            {title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-muted-foreground">{summary}</p>
        {techStack.length > 0 ? (
          <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
            {techStack.slice(0, 3).map((tech) => (
              <li key={tech}>
                <Badge variant="neutral" className="font-bold">{tech}</Badge>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {liveUrl || repoUrl ? (
        <div className="flex items-center gap-3 border-t-2 border-border pt-2">
          {liveUrl ? (
            <Button className="h-11 px-4 max-md:flex-1" nativeButton={false} render={<a href={liveUrl} target="_blank" rel="noopener noreferrer" />}>
              Live
            </Button>
          ) : null}
          {repoUrl ? (
            <Button className="h-11 px-4 max-md:flex-1" variant="neutral" nativeButton={false} render={<a href={repoUrl} target="_blank" rel="noopener noreferrer" />}>
              GitHub
            </Button>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
