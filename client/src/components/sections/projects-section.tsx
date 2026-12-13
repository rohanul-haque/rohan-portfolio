import Link from "next/link";
import { ProjectCard } from "@/components/project/project-card";
import { ProjectsFilter, type FilterOption } from "@/components/sections/projects-filter";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Button } from "@/components/ui/button";
import type { ProjectCard as ProjectCardData } from "@/types/api";

const LABELS: Record<ProjectCardData["category"], string> = { fullstack: "Full Stack", frontend: "Frontend", backend: "Backend" };
const SHOWN = 4;

/** Featured projects with category filter. `null` or empty renders nothing. */
export function ProjectsSection({ projects }: { projects: ProjectCardData[] | null }) {
  if (!projects || projects.length === 0) return null;

  const options: FilterOption[] = [
    { value: "all", label: "All" },
    ...(Object.keys(LABELS) as Array<keyof typeof LABELS>)
      .filter((c) => projects.some((p) => p.category === c))
      .map((c) => ({ value: c, label: LABELS[c] })),
  ];
  const items = projects.map((p) => ({ key: `${p.category}|${p.slug}`, node: <ProjectCard project={p} /> }));

  return (
    <section id="projects" aria-labelledby="projects-title" className="border-y-2 border-border bg-secondary-background py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <StickerBadge color="main" rotate={-2}>
            Selected Work ✱
          </StickerBadge>
          <h2 id="projects-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            Featured Projects
          </h2>
        </div>
        <ProjectsFilter options={options} items={items} limit={SHOWN} />
        <div className="mt-8 flex justify-center">
          <Button size="lg" className="bg-accent-yellow" nativeButton={false} render={<Link href="/projects" />}>
            View all projects →
          </Button>
        </div>
      </div>
    </section>
  );
}
