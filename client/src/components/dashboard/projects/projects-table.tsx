"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, GripVertical, Pencil, Plus, Save } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { ProjectDialog } from "@/components/dashboard/projects/project-dialog";
import { SearchInput } from "@/components/dashboard/search-input";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { StatusTabs } from "@/components/dashboard/status-tabs";
import { CATEGORY_LABELS, PROJECTS_PAGE_SIZE, PROJECTS_QUERY_KEY, type AdminProject, type AdminProjectsMeta, type AdminProjectsPage } from "@/components/dashboard/projects/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { adminApi, adminApiWithMeta, AdminApiError } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

const CHIP = "rounded-base border border-border px-2 py-0.5 text-xs font-bold";
const TH = "h-auto px-3 py-2.5 text-xs font-bold uppercase text-main-foreground";

const TAB_ITEMS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "featured", label: "Featured" },
  { value: "draft", label: "Draft" },
];

type RowProps = { project: AdminProject; sortable: boolean; onToggleFeatured: (p: AdminProject, featured: boolean) => void; onEdit: (p: AdminProject) => void };

function ProjectRow({ project, sortable, onToggleFeatured, onEdit }: RowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: project._id, disabled: !sortable });
  const published = project.status === "published";

  return (
    <TableRow ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("bg-secondary-background", isDragging && "relative z-10 opacity-80")}>
      <TableCell className="w-10 px-3 py-3">
        <button
          type="button"
          disabled={!sortable}
          aria-label={`Drag to reorder ${project.title}`}
          title={sortable ? undefined : "Clear the filter and search to reorder"}
          className="flex size-8 cursor-grab touch-none items-center justify-center text-muted-foreground disabled:cursor-not-allowed disabled:opacity-40"
          {...attributes}
          {...listeners}
        >
          <GripVertical aria-hidden="true" className="size-5" />
        </button>
      </TableCell>
      <TableCell className="px-3 py-3">
        <div className="flex items-center gap-2">
          <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-base border-2 border-border bg-background">
            {project.coverImage ? <Image src={project.coverImage.url} alt="" fill unoptimized sizes="56px" className="object-cover" /> : null}
          </div>
          <div className="min-w-0">
            <div className="font-heading text-base font-bold">{project.title}</div>
            <div className="font-mono text-xs text-muted-foreground">/projects/{project.slug}</div>
          </div>
        </div>
      </TableCell>
      <TableCell className="px-3 py-3">
        <div className="mb-1 text-xs font-bold">{CATEGORY_LABELS[project.category]}</div>
        <div className="flex flex-wrap gap-1">
          {project.techStack.slice(0, 3).map((t) => (
            <span key={t} className="rounded-base border border-border bg-background px-1.5 py-0.5 font-mono text-xs">
              {t}
            </span>
          ))}
          {project.techStack.length > 3 ? <span className="px-1 py-0.5 font-mono text-xs text-muted-foreground">+{project.techStack.length - 3}</span> : null}
        </div>
      </TableCell>
      <TableCell className="px-3 py-3">
        <Checkbox checked={project.featured} onCheckedChange={(v) => onToggleFeatured(project, v === true)} aria-label={`Featured ${project.title}`} className="size-5" />
      </TableCell>
      <TableCell className="px-3 py-3 whitespace-nowrap">
        <span className={cn(CHIP, published ? "bg-accent-green text-main-foreground" : "bg-accent-yellow text-main-foreground")}>{published ? "Published" : "Draft"}</span>
      </TableCell>
      <TableCell className="px-3 py-3 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1">
          <Button type="button" variant="neutral" className="h-11 bg-background px-2 text-xs" onClick={() => onEdit(project)}>
            <Pencil aria-hidden="true" className="size-4" />
            Edit
          </Button>
          {published ? (
            <Button variant="neutral" size="icon-lg" className="bg-background" aria-label={`Open ${project.title} on the site`} render={<Link href={`/projects/${project.slug}`} target="_blank" />}>
              <ExternalLink aria-hidden="true" />
            </Button>
          ) : (
            <Button variant="neutral" size="icon-lg" className="bg-background" disabled aria-label={`${project.title} is a draft and is not public yet`}>
              <ExternalLink aria-hidden="true" />
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

export function ProjectsTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const status = searchParams.get("status") ?? "all";
  const q = searchParams.get("q") ?? "";
  const [localIds, setLocalIds] = useState<string[] | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const queryKey = [...PROJECTS_QUERY_KEY, status, q] as const;
  const { data, error, isPending } = useQuery({
    queryKey,
    queryFn: () => {
      const params = new URLSearchParams({ status, limit: String(PROJECTS_PAGE_SIZE) });
      if (q) params.set("q", q);
      return adminApiWithMeta<AdminProject[], AdminProjectsMeta>(`/projects?${params.toString()}`).then(({ data: items, meta }): AdminProjectsPage => ({ items, meta }));
    },
    placeholderData: (prev) => prev,
  });

  const items = useMemo(() => data?.items ?? [], [data]);
  /** Reorder sends every project id, so it is only possible on the unfiltered list that fits one page. */
  const canReorder = status === "all" && !q && (data?.meta.total ?? 0) <= PROJECTS_PAGE_SIZE;
  const ordered = useMemo(() => {
    if (!localIds || !canReorder) return items;
    const byId = new Map(items.map((p) => [p._id, p]));
    const known = new Set(localIds);
    return [...localIds.map((id) => byId.get(id)).filter((p): p is AdminProject => !!p), ...items.filter((p) => !known.has(p._id))];
  }, [items, localIds, canReorder]);
  const changed = canReorder && ordered.some((p, i) => p._id !== items[i]?._id);

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const ids = ordered.map((p) => p._id);
    setLocalIds(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  };

  const saveOrder = useMutation({
    mutationFn: () => adminApi<AdminProject[]>("/projects/reorder", { method: "PATCH", body: { ids: ordered.map((p) => p._id) } }),
    onSuccess: () => {
      setLocalIds(null);
      void queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEY });
      toast.add({ type: "success", title: "Order saved" });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not save order", description: err.message }),
  });

  const toggleFeatured = useMutation({
    mutationFn: ({ project, featured }: { project: AdminProject; featured: boolean }) => adminApi<AdminProject>(`/projects/${project._id}`, { method: "PUT", body: { featured } }),
    onMutate: async ({ project, featured }) => {
      await queryClient.cancelQueries({ queryKey: PROJECTS_QUERY_KEY });
      const previous = queryClient.getQueriesData<AdminProjectsPage>({ queryKey: PROJECTS_QUERY_KEY });
      queryClient.setQueriesData<AdminProjectsPage>({ queryKey: PROJECTS_QUERY_KEY }, (page) =>
        page ? { ...page, items: page.items.map((p) => (p._id === project._id ? { ...p, featured } : p)), meta: { ...page.meta, counts: { ...page.meta.counts, featured: page.meta.counts.featured + (featured ? 1 : -1) } } } : page,
      );
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      ctx?.previous.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toast.add({ type: "error", title: "Could not update featured", description: err.message });
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEY }),
  });

  const dialogTarget = searchParams.get("new") === "1" ? "new" : searchParams.get("edit");
  const closeDialog = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("new");
    params.delete("edit");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [router, pathname, searchParams]);

  /** The add/edit dialog lives in the URL: `?new=1` / `?edit=<id>`. */
  const openDialog = (key: "new" | "edit", value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("new");
    params.delete("edit");
    params.set(key, value);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-[28px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">Projects Manager</h1>
            <SectionVisibilitySwitch sectionKey="projects" show="chip" chipLabel="Section Visible" />
          </div>
          <p className="mt-1 text-base text-muted-foreground">Reorder portfolio projects, toggle featured flags, and manage case studies shown on the Home &amp; Projects pages.</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <SectionVisibilitySwitch sectionKey="projects" show="control" />
          <Button type="button" className="h-11 bg-accent-yellow px-4" onClick={() => openDialog("new", "1")}>
            <Plus aria-hidden="true" />
            Add Project
          </Button>
          <Button type="button" className="h-11 px-6" disabled={!changed || saveOrder.isPending} onClick={() => saveOrder.mutate()}>
            {saveOrder.isPending ? <Spinner aria-hidden="true" /> : <Save aria-hidden="true" />}
            Save Changes
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusTabs pills items={TAB_ITEMS} counts={data?.meta.counts} />
        <SearchInput placeholder="Search projects..." className="min-w-60 bg-secondary-background sm:w-72" />
      </div>

      {error && !data ? (
        <Alert variant="destructive">
          <AlertDescription className="text-white">{error instanceof AdminApiError ? error.message : "Could not load projects."}</AlertDescription>
        </Alert>
      ) : isPending ? (
        <Skeleton className="h-72 w-full" aria-busy="true" />
      ) : ordered.length === 0 ? (
        <p className="rounded-base border-2 border-dashed border-border bg-secondary-background p-10 text-center text-sm font-bold text-muted-foreground">
          {q || status !== "all" ? "No projects match this filter." : "No projects yet. Use “Add Project” to create the first one."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-base border-2 border-border bg-secondary-background shadow-shadow">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={ordered.map((p) => p._id)} strategy={verticalListSortingStrategy}>
              <Table className="min-w-190">
                <TableHeader className="border-b-2 border-border bg-main">
                  <TableRow className="hover:bg-main">
                    <TableHead className="h-auto w-10 px-3 py-2.5" />
                    <TableHead className={TH}>Project</TableHead>
                    <TableHead className={TH}>Category &amp; Stack</TableHead>
                    <TableHead className={TH}>Featured</TableHead>
                    <TableHead className={TH}>Status</TableHead>
                    <TableHead className={cn(TH, "text-right")}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ordered.map((p) => (
                    <ProjectRow key={p._id} project={p} sortable={canReorder} onToggleFeatured={(project, featured) => toggleFeatured.mutate({ project, featured })} onEdit={(project) => openDialog("edit", project._id)} />
                  ))}
                </TableBody>
              </Table>
            </SortableContext>
          </DndContext>
        </div>
      )}
      <ProjectDialog target={dialogTarget} onClose={closeDialog} />
      {data && data.meta.total > PROJECTS_PAGE_SIZE ? <p className="text-sm text-muted-foreground">Showing the first {PROJECTS_PAGE_SIZE} of {data.meta.total} projects.</p> : null}
    </div>
  );
}
