import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { JsonLd } from "@/components/seo/json-ld";
import { ProjectCard } from "@/components/project/project-card";
import { ProjectGallery } from "@/components/project/project-gallery";
import { PageHeader } from "@/components/site/page-header";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProject, getProjectSlugs, getSettings } from "@/lib/api";
import { absoluteUrl, buildProjectGraph } from "@/lib/seo";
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
      images: image ? [{ url: image.url, width: image.width, height: image.height, alt: image.alt || project.title }] : undefined,
    },
  };
}

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-bold uppercase text-muted-foreground">{label}</dt>
      <dd className="font-bold">{children}</dd>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-heading text-[22px]/7 md:text-[28px]/9">{title}</h2>
      {children}
    </section>
  );
}

/** /projects/[slug] — case study: header, cover, meta card, gallery, problem / solution / features, related projects. */
export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProject(slug), getSettings()]);
  const { title, summary, coverImage, liveUrl, repoUrl, role, duration, category, techStack, gallery, problem, solution, features, related } = project;

  return (
    <>
      <JsonLd data={buildProjectGraph(settings, project)} />
      <PageHeader
        title="Project Details"
        titleAs="p"
        subtitle="Full-stack case study covering architecture, stack, and production outcomes."
        backHref="/projects"
        backLabel="Back to Projects"
      />

      <article className="py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 md:px-6">
          <header className="flex flex-col gap-4">
            <StickerBadge rotate={-1} className="w-fit py-1">
              Case Study ✱
            </StickerBadge>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="flex max-w-prose flex-col gap-3">
                <h1 className="font-heading text-[32px]/10 tracking-[-0.5px] md:text-[56px]/[60px] md:tracking-[-1.5px]">{title}</h1>
                <p className="text-lg text-muted-foreground">{summary}</p>
              </div>
              {liveUrl || repoUrl ? (
                <div className="flex shrink-0 flex-wrap items-center gap-3">
                  {liveUrl ? (
                    <Button size="lg" className="h-11 px-6" nativeButton={false} render={<a href={liveUrl} target="_blank" rel="noopener noreferrer" />}>
                      Live Demo <ArrowUpRight aria-hidden="true" />
                    </Button>
                  ) : null}
                  {repoUrl ? (
                    <Button size="lg" variant="neutral" className="h-11 bg-secondary-background px-6" nativeButton={false} render={<a href={repoUrl} target="_blank" rel="noopener noreferrer" />}>
                      Source Code
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </header>

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <div className="flex min-w-0 flex-col gap-10">
              {coverImage ? (
                <div className="rounded-base border-2 border-border bg-secondary-background p-2 shadow-shadow">
                  <div className="relative aspect-video overflow-hidden rounded-base border-2 border-border">
                    <Image src={coverImage.url} alt={coverImage.alt || `${title} screenshot`} fill priority sizes="(min-width: 1200px) 860px, 100vw" className="object-cover" />
                  </div>
                </div>
              ) : null}

              <ProjectGallery images={gallery} title={title} />

              {problem || solution || features.length > 0 ? (
                <div className="flex flex-col gap-8">
                  {problem ? (
                    <Block title="The Problem">
                      <p className="whitespace-pre-line text-lg text-muted-foreground">{problem}</p>
                    </Block>
                  ) : null}
                  {solution ? (
                    <Block title="The Solution">
                      <p className="whitespace-pre-line text-lg text-muted-foreground">{solution}</p>
                    </Block>
                  ) : null}
                  {features.length > 0 ? (
                    <Block title="Key Features">
                      <ul className="flex flex-col gap-2 pl-6 text-lg">
                        {features.map((f) => (
                          <li key={f} className="pl-1 marker:content-['✱_']">
                            {f}
                          </li>
                        ))}
                      </ul>
                    </Block>
                  ) : null}
                </div>
              ) : null}
            </div>

            <aside aria-label="Project info" className="lg:sticky lg:top-24">
              <Card className="gap-4 bg-secondary-background">
                <CardHeader>
                  <CardTitle>
                    <h2 className="font-heading text-xl">Project Info</h2>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <dl className="flex flex-col gap-4">
                    {role ? <MetaRow label="Role">{role}</MetaRow> : null}
                    {duration ? <MetaRow label="Duration">{duration}</MetaRow> : null}
                    <MetaRow label="Category">{CATEGORY_LABELS[category]}</MetaRow>
                    <MetaRow label="Stack">
                      <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
                        {techStack.map((t) => (
                          <li key={t}>
                            <Badge variant="neutral" className="font-bold">
                              {t}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    </MetaRow>
                  </dl>
                </CardContent>
              </Card>
            </aside>
          </div>

          {related.length > 0 ? (
            <section aria-labelledby="related-title" className="flex flex-col gap-6 border-t-2 border-border pt-10">
              <div className="flex flex-col items-center gap-2 text-center">
                <StickerBadge rotate={-2} className="py-1">
                  Same Category ✱
                </StickerBadge>
                <h2 id="related-title" className="font-heading text-[22px]/7 md:text-[28px]/9">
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
        </div>
      </article>
    </>
  );
}
