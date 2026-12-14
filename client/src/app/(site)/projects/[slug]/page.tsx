import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { JsonLd } from "@/components/seo/json-ld";
import { ProjectCard } from "@/components/project/project-card";
import { ProjectGallery } from "@/components/project/project-gallery";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Card } from "@/components/ui/card";
import { getProject, getProjectSlugs, getSettings } from "@/lib/api";
import { DEFAULT_OG_IMAGE, absoluteUrl, buildProjectGraph } from "@/lib/seo";
import type { Metadata } from "next";

const CATEGORY_LABELS = { fullstack: "Full Stack", frontend: "Frontend", backend: "Backend" } as const;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  try {
    const slugs = await getProjectSlugs();
    if (slugs.length > 0) return slugs.map(({ slug }) => ({ slug }));
  } catch {
    // API unreachable at build time: fall through, pages render on demand.
  }
  // Cache Components needs at least one param to validate the route; this one simply 404s.
  return [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProject(slug), getSettings()]);
  const title = project.seo?.title || project.title;
  const description = project.seo?.description || project.summary;
  const canonical = `/projects/${project.slug}`;
  const image = project.seo?.ogImage ?? project.coverImage;
  return {
    title,
    description,
    alternates: { canonical },
    robots: project.seo?.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      title: `${title} | ${settings.siteName}`,
      description,
      url: absoluteUrl(settings, canonical),
      images: image ? [{ url: image.url, width: image.width, height: image.height, alt: image.alt || project.title }] : [DEFAULT_OG_IMAGE],
    },
  };
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-bold uppercase text-muted-foreground">{label}</dt>
      <dd className="font-bold">{children}</dd>
    </div>
  );
}

/** /projects/[slug] — case study laid out like a product page: section nav, breadcrumb hero, overview + cover, facts, features, screenshots, related. */
export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProject(slug), getSettings()]);
  const { title, summary, coverImage, liveUrl, repoUrl, role, duration, category, techStack, gallery, problem, solution, features, related } = project;

  const hasOverview = Boolean(problem || solution || coverImage);
  const sections = [
    hasOverview ? { id: "overview", label: "Overview" } : null,
    features.length > 0 ? { id: "features", label: "Key Features" } : null,
    gallery.length > 0 ? { id: "screenshots", label: "Screenshots" } : null,
    related.length > 0 ? { id: "related", label: "Related Projects" } : null,
  ].filter((x): x is { id: string; label: string } => x !== null);

  return (
    <article className="mx-auto flex max-w-[1200px] flex-col gap-12 px-4 py-8 md:gap-16 md:px-6 md:py-12">
      <JsonLd data={buildProjectGraph(settings, project)} />

      <nav aria-label="Project sections" className="flex flex-wrap items-center gap-x-8 gap-y-2 rounded-base border-2 border-border bg-secondary-background px-5 py-4 shadow-shadow">
        <span className="max-w-full truncate font-heading text-lg">{title}</span>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm font-bold">
          <li>
            <a href="#top" className="hover:underline">
              Top
            </a>
          </li>
          {sections.map((sec) => (
            <li key={sec.id}>
              <a href={`#${sec.id}`} className="hover:underline">
                {sec.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <header id="top" className="flex scroll-mt-24 flex-col gap-6">
        <Breadcrumb>
          <BreadcrumbList className="gap-2 text-sm font-bold sm:gap-2">
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/projects" />}>Projects</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage className="max-w-[40ch] truncate">{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col gap-4">
          <StickerBadge rotate={-1} className="w-fit py-1">
            Case Study ✱
          </StickerBadge>
          <h1 className="font-heading text-[36px]/[42px] tracking-[-1px] md:text-[64px]/[68px] md:tracking-[-2px]">{title}</h1>
          <p className="max-w-3xl text-xl text-muted-foreground md:text-2xl">{summary}</p>
        </div>

        {liveUrl || repoUrl ? (
          <div className="flex flex-wrap items-center gap-4">
            {liveUrl ? (
              <Button size="lg" className="h-12 px-6 text-base" nativeButton={false} render={<a href={liveUrl} target="_blank" rel="noopener noreferrer" />}>
                Live Demo <ArrowUpRight aria-hidden="true" />
              </Button>
            ) : null}
            {repoUrl ? (
              <Button size="lg" variant="neutral" className="h-12 bg-secondary-background px-6 text-base" nativeButton={false} render={<a href={repoUrl} target="_blank" rel="noopener noreferrer" />}>
                Source Code
              </Button>
            ) : null}
          </div>
        ) : null}
      </header>

      {hasOverview ? (
        <section id="overview" aria-label="Overview" className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-2 lg:gap-14">
          {problem || solution ? (
            <div className="flex flex-col gap-8">
              {problem ? (
                <div className="flex flex-col gap-3">
                  <h2 className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">The Problem</h2>
                  <p className="whitespace-pre-line text-lg text-muted-foreground">{problem}</p>
                </div>
              ) : null}
              {solution ? (
                <div className="flex flex-col gap-3">
                  <h2 className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">The Solution</h2>
                  <p className="whitespace-pre-line text-lg text-muted-foreground">{solution}</p>
                </div>
              ) : null}
            </div>
          ) : null}
          {coverImage ? (
            <div className={cn("rounded-base border-2 border-border bg-secondary-background p-2 shadow-shadow", !(problem || solution) && "lg:col-span-2")}>
              <div className="relative aspect-video overflow-hidden rounded-base border-2 border-border">
                <Image src={coverImage.url} alt={coverImage.alt || `${title} screenshot`} fill priority sizes="(min-width: 1200px) 560px, 100vw" className="object-cover" />
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      <Card className="bg-secondary-background p-6">
        <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {role ? <Fact label="Role">{role}</Fact> : null}
          {duration ? <Fact label="Duration">{duration}</Fact> : null}
          <Fact label="Category">{CATEGORY_LABELS[category]}</Fact>
          <Fact label="Stack">
            <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
              {techStack.map((t) => (
                <li key={t}>
                  <Badge variant="neutral" className="font-bold">
                    {t}
                  </Badge>
                </li>
              ))}
            </ul>
          </Fact>
        </dl>
      </Card>

      {features.length > 0 ? (
        <section id="features" aria-labelledby="features-title" className="flex scroll-mt-24 flex-col gap-6">
          <h2 id="features-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            Key Features
          </h2>
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <li key={f} className="flex gap-3 rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow">
                <span aria-hidden="true" className="font-heading text-xl">
                  ✱
                </span>
                <span className="text-lg">{f}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {gallery.length > 0 ? (
        <div id="screenshots" className="scroll-mt-24">
          <ProjectGallery images={gallery} title={title} />
        </div>
      ) : null}

      {related.length > 0 ? (
        <section id="related" aria-labelledby="related-title" className="flex scroll-mt-24 flex-col gap-6 border-t-2 border-border pt-10">
          <div className="flex flex-col items-center gap-2 text-center">
            <StickerBadge rotate={-2} className="py-1">
              Same Category ✱
            </StickerBadge>
            <h2 id="related-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
              Related Projects
            </h2>
          </div>
          <ul className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {related.slice(0, 3).map((p) => (
              <li key={p.slug} className="min-w-0">
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
