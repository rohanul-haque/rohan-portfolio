import { ComingSoon } from "@/components/site/section-notice";
import { PROJECT_CATEGORIES } from "@/shared";
import { SearchX } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ProjectCard } from "@/components/project/project-card";
import { EmptyState } from "@/components/site/empty-state";
import { LinkPagination } from "@/components/site/link-pagination";
import { ListToolbar } from "@/components/site/list-toolbar";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { getProjects, getSettings } from "@/lib/api";
import { firstParam, pageParam } from "@/lib/list-url";
import { buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import ProjectsLoading from "./loading";

const PAGE_SIZE = 12;
const SORTS = [
  { value: "newest", label: "Sort: Newest" },
  { value: "featured", label: "Sort: Featured" },
];
const CATEGORIES = [
  { value: "", label: "All" },
  { value: "fullstack", label: "Full Stack" },
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
];
const DEFAULTS = { sort: "newest", page: 1 };
const SUBTITLE = "Production web apps, APIs, and open-source tools.";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Reads and validates the URL: unknown values fall back to the defaults instead of reaching the API. */
function readFilters(sp: Record<string, string | string[] | undefined>) {
  const category = firstParam(sp.category);
  const sort = firstParam(sp.sort);
  return {
    q: firstParam(sp.q).slice(0, 100),
    category: (PROJECT_CATEGORIES as readonly string[]).includes(category) ? category : "",
    sort: SORTS.some((s) => s.value === sort) ? sort : DEFAULTS.sort,
    page: pageParam(sp.page),
  };
}

/** Static on purpose (see the blog list): filtered URLs are marked noindex by `proxy.ts`. */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildPageMetadata({
    settings,
    title: "Projects",
    description: `${SUBTITLE} Projects by ${settings.siteName}.`,
    path: "/projects",
    noindex: settings.sections.projects === false,
  });
}

async function ProjectsList({ searchParams }: { searchParams: SearchParams }) {
  const filters = readFilters(await searchParams);
  const query = new URLSearchParams({ sort: filters.sort, page: String(filters.page), limit: String(PAGE_SIZE) });
  if (filters.q) query.set("q", filters.q);
  if (filters.category) query.set("category", filters.category);
  const [{ items, meta }, settings] = await Promise.all([getProjects(query.toString()), getSettings()]);
  if (settings.sections.projects === false) return <ComingSoon page="Projects" />;
  const filtered = Boolean(filters.q || filters.category || filters.page > 1);

  return (
    <>
      <PageHeader title="Projects" breadcrumb={[{ label: "Home", href: "/" }, { label: "Projects" }]} />
      <section className="py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 md:px-6">
          <ListToolbar
            basePath="/projects"
            searchLabel="Search projects"
            searchPlaceholder="Search projects..."
            q={filters.q}
            categories={CATEGORIES}
            category={filters.category}
            sortOptions={SORTS}
            sort={filters.sort}
            defaults={DEFAULTS}
          />

          {items.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title={filtered ? "No projects match this filter" : "No projects found"}
              description={filtered ? "Try clearing your search or switching back to All." : "Nothing has been added here yet. Please check back soon."}
              action={
                filtered ? (
                  <Button nativeButton={false} render={<Link href="/projects" />}>
                    Reset Filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <ul className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((project, index) => (
                <li key={project.slug} className="min-w-0">
                  <ProjectCard project={project} as="h2" priority={index === 0} />
                </li>
              ))}
            </ul>
          )}

          <LinkPagination
            basePath="/projects"
            params={{ q: filters.q, category: filters.category, sort: filters.sort }}
            defaults={DEFAULTS}
            page={meta.page}
            totalPages={meta.totalPages}
          />
        </div>
      </section>
    </>
  );
}

/** /projects — everything (search, category, sort, page) is in the URL and rendered on the server. */
export default function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<ProjectsLoading />}>
      <ProjectsList searchParams={searchParams} />
    </Suspense>
  );
}
