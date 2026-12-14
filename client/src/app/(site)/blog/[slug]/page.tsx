import { ArrowUpRight, Eye } from "lucide-react";
import type { Metadata } from "next";
import { PostCard } from "@/components/blog/post-card";
import { RichContent } from "@/components/blog/rich-content";
import { ShareButtons } from "@/components/blog/share-buttons";
import { SourceBadge } from "@/components/blog/source-badge";
import { ViewTracker } from "@/components/blog/view-tracker";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/site/page-header";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPost, getPostSlugs, getSettings } from "@/lib/api";
import { samplePostDetail, samplePosts } from "@/lib/sample-content";
import { DEFAULT_OG_IMAGE, absoluteUrl, buildPostGraph } from "@/lib/seo";
import { isBangla, shortUrl } from "@/lib/text";
import { cn, formatCompact, formatDate } from "@/lib/utils";
import Image from "next/image";

type Params = Promise<{ slug: string }>;

/** The real post from the API; while the dashboard has no such post, a placeholder article with the same slug. */
async function loadPost(slug: string) {
  const sample = samplePostDetail(slug);
  try {
    return await getPost(slug);
  } catch (error) {
    if (sample) return sample;
    throw error;
  }
}

const SOURCE_NAMES = { linkedin: "LinkedIn", facebook: "Facebook", original: "this site" } as const;

export async function generateStaticParams() {
  try {
    const slugs = await getPostSlugs();
    if (slugs.length > 0) return slugs.map(({ slug }) => ({ slug }));
  } catch {
    // API unreachable at build time: pages render on demand instead.
  }
  if (samplePosts.length > 0) return samplePosts.map(({ slug }) => ({ slug }));
  // Cache Components needs at least one param to validate the route; this one simply 404s.
  return [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([loadPost(slug), getSettings()]);
  const title = post.seo?.title || post.title;
  const description = post.seo?.description || post.excerpt;
  const canonical = `/blog/${post.slug}`;
  const image = post.seo?.ogImage ?? post.coverImage;
  return {
    title,
    description,
    keywords: post.tags,
    authors: [{ name: settings.siteName }],
    alternates: { canonical },
    twitter: { card: "summary_large_image", title, description, images: [image?.url ?? DEFAULT_OG_IMAGE.url] },
    robots: post.seo?.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      title: `${title} | ${settings.siteName}`,
      description,
      url: absoluteUrl(settings, canonical),
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [settings.siteName],
      tags: post.tags,
      images: image ? [{ url: image.url, width: image.width, height: image.height, alt: image.alt || post.title }] : [DEFAULT_OG_IMAGE],
    },
  };
}

/** /blog/[slug] — back banner, title + author row, share, cover, sanitised body, original-post card, tags, related posts. */
export default async function BlogArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([loadPost(slug), getSettings()]);
  const { title, coverImage, contentHtml, originalUrl, source, tags, share, related, language, readingTime, publishedAt, views } = post;
  const bangla = language === "bn" || isBangla(title);
  const url = absoluteUrl(settings, `/blog/${post.slug}`);

  return (
    <>
      <JsonLd data={buildPostGraph(settings, post)} />
      <ViewTracker slug={post.slug} />

      <PageHeader
        title="Blog Article"
        titleAs="p"
        subtitle="Deep dives on MERN architecture, database performance, and production patterns."
        backHref="/blog"
        backLabel="Back to Blog"
      />

      <section className="py-12 md:py-20">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-4 md:px-6">
          <article className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <StickerBadge color="yellow" rotate={-1} className="w-fit">
                Blog Article Details
              </StickerBadge>
              <h1
                lang={bangla ? "bn" : undefined}
                className={cn("text-[28px]/9 font-extrabold tracking-[-0.5px] md:text-[44px]/[52px] md:tracking-[-1px]", bangla ? "font-bangla" : "font-heading")}
              >
                {title}
              </h1>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground">
                  <div className="flex items-center gap-2 text-foreground">
                    <Avatar className="size-8 overflow-hidden rounded-base! border-2 border-border">
                      <AvatarImage src={settings.brandLogo?.url ?? "/logo.jpg"} alt="" className="rounded-base! object-cover object-top" />
                      <AvatarFallback className="rounded-base! bg-main font-heading text-main-foreground">{Array.from(settings.siteName)[0]}</AvatarFallback>
                    </Avatar>
                    <span className="font-bold">{settings.siteName}</span>
                  </div>
                  <span aria-hidden="true">•</span>
                  <span className="font-mono text-sm">{readingTime} min read</span>
                  <span aria-hidden="true">•</span>
                  <time dateTime={publishedAt} className="font-mono text-sm">
                    {formatDate(publishedAt)}
                  </time>
                  <span aria-hidden="true">•</span>
                  <span className="inline-flex items-center gap-1 font-mono text-sm">
                    <Eye aria-hidden="true" className="size-4" />
                    {formatCompact(views)} views
                  </span>
                </div>
                <ShareButtons url={url} title={title} enabled={share} />
              </div>
            </div>

            {coverImage ? (
              <Card className="gap-0 overflow-hidden p-0">
                <Image
                  src={coverImage.url}
                  alt={coverImage.alt || title}
                  width={coverImage.width || 1200}
                  height={coverImage.height || 630}
                  sizes="(min-width: 1248px) 1200px, 100vw"
                  priority
                  className="block max-h-[480px] w-full object-cover"
                />
              </Card>
            ) : null}

            <RichContent html={contentHtml} language={language} className="pt-2" />

            {originalUrl ? (
              <Card className="max-w-[720px] flex-row flex-wrap items-center justify-between gap-4 bg-secondary-background p-5">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="flex items-center gap-2 text-sm font-bold">
                    Originally posted on {SOURCE_NAMES[source]}
                    <SourceBadge source={source} />
                  </span>
                  <span className="truncate font-mono text-sm text-muted-foreground">{shortUrl(originalUrl)}</span>
                </div>
                <a
                  href={originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: "neutral" }))}
                >
                  View original
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Card>
            ) : null}

            {tags.length > 0 ? (
              <ul aria-label="Tags" className="flex max-w-[720px] flex-wrap gap-2">
                {tags.map((tag) => (
                  <li key={tag}>
                    <Badge variant="neutral" className="bg-secondary-background">
                      #{tag}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : null}
          </article>

          {related.length > 0 ? (
            <section aria-labelledby="related-heading" className="flex flex-col gap-6 border-t-2 border-border pt-6">
              <div className="flex flex-col items-center gap-2 text-center">
                <StickerBadge color="yellow" rotate={-2}>
                  Same Category ✱
                </StickerBadge>
                <h2 id="related-heading" className="font-heading text-[28px]/9 font-extrabold">
                  Related Posts
                </h2>
              </div>
              <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
                {related.slice(0, 3).map((p) => (
                  <PostCard key={p.slug} post={p} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </section>
    </>
  );
}
