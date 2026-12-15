"use client";

import { SelectField } from "@/components/common/select-field";
import { zodResolver } from "@hookform/resolvers/zod";
import { PROJECT_CATEGORIES, projectCreateSchema, type ProjectCreateInput, type ProjectFormInput } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FolderOpen } from "lucide-react";
import { useEffect } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { EditorDialog } from "@/components/dashboard/editor-dialog";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { TagInput } from "@/components/dashboard/tag-input";
import { CATEGORY_LABELS, PROJECTS_QUERY_KEY, type AdminProject } from "@/components/dashboard/projects/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";

type FullProject = AdminProject & Partial<Omit<ProjectFormInput, "title" | "slug" | "category" | "summary" | "techStack" | "coverImage" | "featured" | "status">> &
  Pick<ProjectFormInput, "coverImage">;

const LABEL = "text-xs font-bold uppercase";
const FIELD = "h-11 bg-background px-3 text-base";
const MONO = "h-11 bg-background px-3 font-mono text-sm";
const TOGGLE_ITEM = "h-9 flex-1 border-transparent bg-transparent px-3 text-xs font-bold aria-pressed:border-border aria-pressed:bg-main aria-pressed:shadow-[2px_2px_0_0_var(--border)]";

/** The slug is made from the title by the server, and role, duration and case-study text are not edited here (stored values are kept). */
const blank = (): ProjectFormInput => ({
  title: "",
  category: "fullstack",
  summary: "",
  techStack: [],
  liveUrl: "",
  repoUrl: "",
  coverImage: null,
  featured: false,
  status: "draft",
});

const toForm = (p: FullProject): ProjectFormInput => ({
  title: p.title,
  category: p.category,
  summary: p.summary,
  techStack: p.techStack,
  liveUrl: p.liveUrl ?? "",
  repoUrl: p.repoUrl ?? "",
  coverImage: p.coverImage ?? null,
  featured: p.featured,
  status: p.status,
});

const resolver: Resolver<ProjectFormInput, unknown, ProjectCreateInput> = (values, context, options) => zodResolver(projectCreateSchema)(values, context, options);

type Props = {
  /** `"new"` opens an empty form, an id opens that project, `null` is closed. */
  target: string | null;
  onClose: () => void;
};

export function ProjectDialog({ target, onClose }: Props) {
  const queryClient = useQueryClient();
  const editId = target && target !== "new" ? target : null;
  const open = target !== null;
  const form = useForm<ProjectFormInput, unknown, ProjectCreateInput>({ resolver, defaultValues: blank() });

  const { data: project, error: loadError } = useQuery({
    queryKey: [...PROJECTS_QUERY_KEY, "detail", editId],
    queryFn: () => adminApi<FullProject>(`/projects/${editId}`),
    enabled: !!editId,
    staleTime: 0,
  });

  useEffect(() => {
    if (target === "new") form.reset(blank());
    else if (project && project._id === target) form.reset(toForm(project));
  }, [target, project, form]);

  useEffect(() => {
    if (loadError) {
      toast.add({ type: "error", title: "Could not load the project", description: loadError.message });
      onClose();
    }
  }, [loadError, onClose]);

  const status = useWatch({ control: form.control, name: "status" }) ?? "draft";

  const save = useMutation({
    mutationFn: (values: ProjectCreateInput) => adminApi<AdminProject>(editId ? `/projects/${editId}` : "/projects", { method: editId ? "PUT" : "POST", body: values }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEY });
      toast.add({ type: "success", title: editId ? "Project updated" : "Project created" });
      form.reset(form.getValues());
      onClose();
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) toast.add({ type: "error", title: "Could not save project", description: err.message });
    },
  });

  const rootError = form.formState.errors.root?.server?.message;
  const ready = target === "new" || (!!project && project._id === target);

  const text = (name: "summary" | "liveUrl" | "repoUrl", label: string, opts: { mono?: boolean; type?: string } = {}) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="gap-1">
          <FormLabel className={LABEL}>{label}</FormLabel>
          <FormControl>
            <Input type={opts.type} className={opts.mono ? MONO : FIELD} {...field} value={field.value ?? ""} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Form {...form}>
      <EditorDialog
        open={open && ready}
        onOpenChange={(next) => !next && onClose()}
        icon={FolderOpen}
        iconClassName="bg-accent-yellow"
        contentClassName="sm:max-w-[680px]"
        title="Add / Edit Project"
        subtitle="Title, category, summary, stack, links and a cover image."
        saveLabel="Save Project"
        onSave={form.handleSubmit((values) => save.mutate(values))}
        saving={save.isPending}
        dirty={form.formState.isDirty}
      >
        <div className="flex flex-col gap-4">
          {rootError ? (
            <Alert variant="destructive">
              <AlertDescription className="text-white">{rootError}</AlertDescription>
            </Alert>
          ) : null}

          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>Project Title</FormLabel>
                <FormControl>
                  <Input className={FIELD} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Category</FormLabel>
                  <FormControl>
                    <SelectField
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={PROJECT_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }))}
                      aria-label="Category"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="featured"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <span aria-hidden="true" className={`${LABEL} hidden select-none md:block`}>
                    &nbsp;
                  </span>
                  <div className="flex h-11 items-center justify-between gap-2 rounded-base border-2 border-border bg-background px-3">
                    <FormLabel className="text-xs font-bold">Featured on Home (max 4)</FormLabel>
                    <Checkbox aria-label="Featured on Home" checked={!!field.value} onCheckedChange={field.onChange} className="size-5" />
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {text("summary", "Short Summary")}

          <FormField
            control={form.control}
            name="techStack"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>Tech Stack</FormLabel>
                <FormControl>
                  <TagInput value={field.value ?? []} onChange={field.onChange} max={12} placeholder="Next.js, MongoDB…" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {text("liveUrl", "Live Demo URL", { mono: true, type: "url" })}
            {text("repoUrl", "Source Code URL", { mono: true, type: "url" })}
          </div>

          <FormField
            control={form.control}
            name="coverImage"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>Image</FormLabel>
                <ImageUploader folder="projects" hint="Shown on the project card and page" value={field.value} onChange={field.onChange} />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormItem className="gap-1">
            <FormLabel className={LABEL}>Status</FormLabel>
            <ToggleGroup
              aria-label="Project status"
              value={[status]}
              onValueChange={(v) => v[0] && form.setValue("status", v[0] as "draft" | "published", { shouldDirty: true })}
              spacing={2}
              className="grid h-11 w-full grid-cols-2 rounded-base border-2 border-border bg-background p-1 md:max-w-xs"
            >
              <ToggleGroupItem value="draft" className={TOGGLE_ITEM}>
                Draft
              </ToggleGroupItem>
              <ToggleGroupItem value="published" className={TOGGLE_ITEM}>
                Published
              </ToggleGroupItem>
            </ToggleGroup>
          </FormItem>
        </div>
      </EditorDialog>
    </Form>
  );
}
