import { ProjectCardSkeleton } from "@/components/project/project-card-skeleton";
import { PageHeader } from "@/components/site/page-header";

export default function ProjectsLoading() {
  return (
    <>
      <PageHeader title="Projects" breadcrumb={[{ label: "Home", href: "/" }, { label: "Projects" }]} />
      <section className="py-16 md:py-24" aria-busy="true">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-6 px-4 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </>
  );
}
