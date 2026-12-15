import { SectionComingSoon, SectionEmpty } from "@/components/site/section-notice";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProjectsFilter, type FilterOption } from "@/components/sections/projects-filter";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Button } from "@/components/ui/button";
import type { ProjectCard as ProjectCardData } from "@/types/api";

const LABELS: Record<ProjectCardData["category"], string> = { fullstack: "Full Stack", frontend: "Frontend", backend: "Backend" };
const SHOWN = 4;

/** Featured projects with category filter. `null` (switched off) renders nothing; empty shows "No projects found". */
export function ProjectsSection({ projects }: { projects: ProjectCardData[] | null }) {
  if (!projects) return <SectionComingSoon id="projects" title="Featured Projects" />;

  // Four fixed tabs: All, Full Stack, Frontend, Backend.
  const options: FilterOption[] = [{ value: "all", label: "All" }, ...(Object.keys(LABELS) as Array<keyof typeof LABELS>).map((c) => ({ value: c, label: LABELS[c] }))];

  return (
    <section id="projects" aria-labelledby="projects-title" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <StickerBadge color="main" rotate={-2}>
            Selected Work ✱
          </StickerBadge>
          <h2 id="projects-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            Featured Projects
          </h2>
        </div>
        {projects.length === 0 ? (
          <SectionEmpty what="projects" />
        ) : (
          <>
            <ProjectsFilter options={options} initial={projects} limit={SHOWN} />
            <div className="mt-8 flex justify-center">
              <Button size="lg" className="bg-accent-yellow" nativeButton={false} render={<Link href="/projects" />}>
                View all projects
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
