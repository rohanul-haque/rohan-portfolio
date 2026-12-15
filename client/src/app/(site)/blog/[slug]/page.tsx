import { ComingSoon } from "@/components/site/section-notice";
import { Eye } from "lucide-react";
import type { Metadata } from "next";
import { PostCard } from "@/components/blog/post-card";
import { RichContent } from "@/components/blog/rich-content";
import { ShareButtons } from "@/components/blog/share-buttons";
import { ViewTracker } from "@/components/blog/view-tracker";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/site/page-header";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getHome, getPost, getPostSlugs, getSettings } from "@/lib/api";
import { optimizedImage } from "@/lib/cloudinary";
import { absoluteUrl, buildPageMetadata, buildPostGraph } from "@/lib/seo";
import { isBangla } from "@/lib/text";
import { cn, formatCompact, formatDate } from "@/lib/utils";
import Image from "next/image";
import { Suspense } from "react";
import { ArticleSkeleton } from "@/components/blog/article-skeleton";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  try {
    const slugs = await getPostSlugs();
    if (slugs.length > 0) return slugs.map(({ slug }) => ({ slug }));
  } catch {
    // API unreachable at build time: pages render on demand instead.
  }
  // Cache Components needs at least one param to validate the route; this one simply 404s.
  return [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([getPost(slug), getSettings()]);
  const title = post.seo?.title || post.title;
  const description = post.seo?.description || post.excerpt || settings.seo.metaDescription;
  // The cover uploaded with the post is what a shared link previews; a custom SEO image is the fallback.
  const image = post.coverImage ?? post.seo?.ogImage;
  const base = buildPageMetadata({ settings, title, description, path: `/blog/${post.slug}`, image, type: "article", noindex: settings.sections.blog === false });
  return {
    ...base,
    keywords: post.tags,
    authors: [{ name: settings.siteName, url: settings.canonicalUrl }],
    robots: post.seo?.noindex || settings.sections.blog === false ? { index: false, follow: false } : base.robots,
    openGraph: {
      ...base.openGraph,
      type: "article",
      locale: post.language === "bn" ? "bn_BD" : "en_US",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [settings.siteName],
      section: "Blog",
      tags: post.tags,
    },
  };
}

/** The Hero section portrait, used as the author avatar; null when the Hero is off or has no image. */
async function loadAuthorImage() {
  try {
    return (await getHome()).hero?.image?.url ?? null;
  } catch {
    return null;
  }
}

/** The article itself: reads the slug, so it renders inside the Suspense boundary of the page below. */
async function BlogArticle({ params }: { params: Params }) {
  const { slug } = await params;
  const [post, settings, authorImage] = await Promise.all([getPost(slug), getSettings(), loadAuthorImage()]);
  if (settings.sections.blog === false) return <ComingSoon page="Blog" />;
  const { title, coverImage, contentHtml, tags, share, related, language, readingTime, publishedAt, views } = post;
  const bangla = language === "bn" || isBangla(title);
  const url = absoluteUrl(settings, `/blog/${post.slug}`);

  return (
    <>
      <JsonLd data={buildPostGraph(settings, post)} />
      <ViewTracker slug={post.slug} />

      <PageHeader
        title="Blog Article Details"
        titleAs="p"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: title }]}
        backHref="/blog"
        backLabel="Back to Blog"
      />

      <section className="py-12 md:py-20">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-4 md:px-6">
          <article className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <h1
                lang={bangla ? "bn" : undefined}
                className={cn("text-[28px]/9 font-extrabold tracking-[-0.5px] md:text-[44px]/[52px] md:tracking-[-1px]", bangla ? "font-bangla" : "font-heading")}
              >
                {title}
              </h1>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground">
                  <div className="flex items-center gap-2 text-foreground">
                    <Avatar className="size-8 overflow-hidden rounded-md! border-2 border-border">
                      <AvatarImage src={authorImage ? optimizedImage(authorImage, 96) : "/hero.png"} alt="" className="rounded-md! object-cover object-top" />
                      <AvatarFallback className="rounded-md! bg-main font-heading text-main-foreground">{Array.from(settings.siteName)[0]}</AvatarFallback>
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

/** /blog/[slug] — back banner, title + author row, share, cover, sanitised body, original-post card, tags, related posts. */
export default function BlogArticlePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <BlogArticle params={params} />
    </Suspense>
  );
}
