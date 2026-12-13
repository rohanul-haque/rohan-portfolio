"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { POST_SOURCES, postCreateSchema, type PostCreateInput, type PostFormInput } from "@rohan/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, NotebookPen, Send } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { SOURCE_LABELS, POSTS_QUERY_KEY, type AdminPost } from "@/components/dashboard/blog/types";
import { EditorDialog } from "@/components/dashboard/editor-dialog";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { TagInput } from "@/components/dashboard/tag-input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";
import { slugify } from "@/lib/text";

const RichTextEditor = dynamic(() => import("@/components/dashboard/blog/rich-text-editor"), {
  ssr: false,
  loading: () => <Skeleton className="h-96 w-full" />,
});

const LABEL = "text-xs font-bold uppercase";
const FIELD = "h-11 bg-background px-3 text-base";
const MONO = "h-11 bg-background px-3 font-mono text-sm";
const BOX = "rounded-base border-2 border-border bg-background p-3";
const AUTOSAVE_MS = 10_000;
const EXCERPT_MAX = 220;

const blank = (): PostFormInput => ({
  title: "",
  slug: "",
  excerpt: "",
  contentHtml: "",
  coverImage: null,
  source: "original",
  originalUrl: "",
  tags: [],
  readingTime: undefined,
  share: { facebook: false, instagram: false, linkedin: false },
  featured: false,
  status: "draft",
  publishedAt: "",
  seo: { title: "", description: "" },
});

const toForm = (p: AdminPost): PostFormInput => ({
  title: p.title,
  slug: p.slug,
  excerpt: p.excerpt ?? "",
  contentHtml: p.contentHtml ?? "",
  coverImage: p.coverImage ?? null,
  source: p.source,
  originalUrl: p.originalUrl ?? "",
  tags: p.tags ?? [],
  readingTime: p.readingTime,
  share: { facebook: !!p.share?.facebook, instagram: !!p.share?.instagram, linkedin: !!p.share?.linkedin },
  featured: p.featured,
  status: p.status,
  publishedAt: p.publishedAt ? p.publishedAt.slice(0, 10) : "",
  seo: { title: p.seo?.title ?? "", description: p.seo?.description ?? "" },
});

/** Empty slug / date / reading time mean "let the server decide", so they must not reach their stricter rules. */
const resolver: Resolver<PostFormInput, unknown, PostCreateInput> = (values, context, options) =>
  zodResolver(postCreateSchema)(
    {
      ...values,
      slug: values.slug || undefined,
      publishedAt: values.publishedAt || undefined,
      originalUrl: values.source === "original" ? "" : values.originalUrl,
      seo: values.seo?.title || values.seo?.description ? values.seo : undefined,
    },
    context,
    options,
  );

type Props = {
  /** `"new"` opens an empty form, an id opens that post, `null` is closed. */
  target: string | null;
  onClose: () => void;
};

export function PostDialog({ target, onClose }: Props) {
  const queryClient = useQueryClient();
  const editId = target && target !== "new" ? target : null;
  const open = target !== null;
  const slugTouched = useRef(false);
  const [words, setWords] = useState(0);
  /** Raw autosave text the user already restored or discarded (so it is not offered again). */
  const [dismissed, setDismissed] = useState<string | null>(null);
  const form = useForm<PostFormInput, unknown, PostCreateInput>({ resolver, defaultValues: blank() });
  const draftKey = `post-draft:${target ?? ""}`;

  const { data: post, error: loadError } = useQuery({
    queryKey: [...POSTS_QUERY_KEY, "detail", editId],
    queryFn: () => adminApi<AdminPost>(`/posts/${editId}`),
    enabled: !!editId,
    staleTime: 0,
  });

  useEffect(() => {
    if (target === "new") {
      slugTouched.current = false;
      form.reset(blank());
    } else if (post && post._id === target) {
      slugTouched.current = true;
      form.reset(toForm(post));
    }
  }, [target, post, form]);

  useEffect(() => {
    if (loadError) {
      toast.add({ type: "error", title: "Could not load the post", description: loadError.message });
      onClose();
    }
  }, [loadError, onClose]);

  const ready = target === "new" || (!!post && post._id === target);
  const dirty = form.formState.isDirty;
  // A locally autosaved draft for this post, offered once per distinct autosave.
  const savedDraft = useMemo(() => {
    if (!open || !ready || typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(draftKey);
    } catch {
      return null;
    }
  }, [open, ready, draftKey]);
  const restore = useMemo(() => {
    if (!savedDraft || savedDraft === dismissed) return null;
    try {
      return JSON.parse(savedDraft) as PostFormInput;
    } catch {
      return null;
    }
  }, [savedDraft, dismissed]);

  // Autosave the in-progress form to this browser every 10 s while it has unsaved changes.
  useEffect(() => {
    if (!open || !ready || !dirty) return;
    const id = window.setInterval(() => {
      try {
        window.localStorage.setItem(draftKey, JSON.stringify(form.getValues()));
      } catch {
        /* storage full or blocked — autosave is best-effort */
      }
    }, AUTOSAVE_MS);
    return () => window.clearInterval(id);
  }, [open, ready, dirty, draftKey, form]);

  const source = useWatch({ control: form.control, name: "source" }) ?? "original";
  const excerpt = useWatch({ control: form.control, name: "excerpt" }) ?? "";
  const computedMinutes = Math.max(1, Math.ceil(words / 200));
  const onWords = useCallback((n: number) => setWords(n), []);

  const save = useMutation({
    mutationFn: (values: PostCreateInput) => adminApi<AdminPost>(editId ? `/posts/${editId}` : "/posts", { method: editId ? "PUT" : "POST", body: values }),
    onSuccess: (_saved, values) => {
      void queryClient.invalidateQueries({ queryKey: POSTS_QUERY_KEY });
      toast.add({ type: "success", title: values.status === "published" ? "Post published" : "Draft saved" });
      window.localStorage.removeItem(draftKey);
      form.reset(form.getValues());
      onClose();
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) toast.add({ type: "error", title: "Could not save post", description: err.message });
    },
  });

  const submit = (status: "draft" | "published") => void form.handleSubmit((values) => save.mutate({ ...values, status }))();
  const rootError = form.formState.errors.root?.server?.message;

  return (
    <Form {...form}>
      <EditorDialog
        open={open && ready}
        onOpenChange={(next) => !next && onClose()}
        icon={NotebookPen}
        iconClassName="bg-accent-yellow"
        contentClassName="sm:max-w-[840px] max-sm:h-dvh max-sm:max-h-dvh max-sm:w-full max-sm:max-w-full max-sm:rounded-none"
        title="Write / Edit Blog Post"
        subtitle="Compose rich-text article content, set source badge, and configure social sharing."
        saveLabel="Publish Post"
        saveIcon={Send}
        secondaryAction={{ label: "Save Draft", onClick: () => submit("draft") }}
        onSave={() => submit("published")}
        saving={save.isPending}
        dirty={dirty}
      >
        <div className="flex flex-col gap-4">
          {rootError ? (
            <Alert variant="destructive">
              <AlertDescription className="text-white">{rootError}</AlertDescription>
            </Alert>
          ) : null}
          {restore ? (
            <Alert>
              <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
                An unsaved draft from this browser was found.
                <span className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      form.reset({ ...blank(), ...restore });
                      form.setValue("title", restore.title, { shouldDirty: true });
                      setDismissed(savedDraft);
                    }}
                  >
                    Restore
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="neutral"
                    onClick={() => {
                      window.localStorage.removeItem(draftKey);
                      setDismissed(savedDraft);
                    }}
                  >
                    Discard
                  </Button>
                </span>
              </AlertDescription>
            </Alert>
          ) : null}

          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>Article Title</FormLabel>
                <FormControl>
                  <Input
                    className={`${FIELD} font-heading text-lg font-bold`}
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      if (!slugTouched.current) form.setValue("slug", slugify(e.target.value), { shouldDirty: true });
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>URL Slug</FormLabel>
                <FormControl>
                  <Input
                    className={MONO}
                    placeholder="auto-from-title"
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) => {
                      slugTouched.current = true;
                      field.onChange(e);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
            <FormField
              control={form.control}
              name="source"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Category / Source Badge</FormLabel>
                  <FormControl>
                    <NativeSelect className="w-full" {...field} value={field.value ?? "original"}>
                      {POST_SOURCES.map((s) => (
                        <option key={s} value={s}>
                          {SOURCE_LABELS[s]}
                        </option>
                      ))}
                    </NativeSelect>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="readingTime"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Read Time (min)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      className={MONO}
                      placeholder={`${computedMinutes} (auto)`}
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="publishedAt"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Publish Date</FormLabel>
                  <FormControl>
                    <Input type="date" className={MONO} {...field} value={typeof field.value === "string" ? field.value : ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {source !== "original" ? (
            <FormField
              control={form.control}
              name="originalUrl"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Original Post URL</FormLabel>
                  <FormControl>
                    <Input type="url" className={MONO} placeholder="https://…" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ) : null}

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-12">
            <div className="md:col-span-7">
              <FormField
                control={form.control}
                name="coverImage"
                render={({ field }) => (
                  <FormItem className="gap-1">
                    <ImageUploader compact folder="posts" hint="1200 × 630" value={field.value} onChange={field.onChange} />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className={`${BOX} flex flex-col gap-1 md:col-span-5`}>
              <span className={LABEL}>Social Share Toggles</span>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                {(["facebook", "instagram", "linkedin"] as const).map((k) => (
                  <FormField
                    key={k}
                    control={form.control}
                    name={`share.${k}`}
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-1.5">
                        <Checkbox checked={!!field.value} onCheckedChange={field.onChange} aria-label={`Share to ${k}`} />
                        <FormLabel className="text-xs font-bold capitalize">{k}</FormLabel>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          <FormField
            control={form.control}
            name="excerpt"
            render={({ field }) => (
              <FormItem className="gap-1">
                <div className="flex items-center justify-between">
                  <FormLabel className={LABEL}>Excerpt</FormLabel>
                  <span className={`font-mono text-xs ${excerpt.length > EXCERPT_MAX ? "text-destructive" : "text-muted-foreground"}`}>
                    {excerpt.length}/{EXCERPT_MAX}
                  </span>
                </div>
                <FormControl>
                  <Textarea rows={2} className="bg-background p-3 text-base" placeholder="Leave blank to use the first 180 characters" {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tags"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>Tags</FormLabel>
                <FormControl>
                  <TagInput value={field.value ?? []} onChange={field.onChange} max={8} placeholder="mongodb, nodejs…" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="contentHtml"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>
                  Article <span className="ml-1 font-mono font-normal text-muted-foreground normal-case">{words} words · ~{computedMinutes} min read</span>
                </FormLabel>
                <RichTextEditor value={field.value ?? ""} onChange={(html) => field.onChange(html)} onWords={onWords} invalid={!!form.formState.errors.contentHtml} />
                <FormMessage />
              </FormItem>
            )}
          />

          <Collapsible className={BOX}>
            <CollapsibleTrigger className="flex w-full items-center justify-between text-left text-xs font-bold uppercase">
              SEO (optional)
              <ChevronDown aria-hidden="true" className="size-4" />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="mt-3 flex flex-col gap-3">
                <FormField
                  control={form.control}
                  name="seo.title"
                  render={({ field }) => (
                    <FormItem className="gap-1">
                      <div className="flex items-center justify-between">
                        <FormLabel className={LABEL}>SEO Title</FormLabel>
                        <span className="font-mono text-xs text-muted-foreground">{(field.value ?? "").length}/60</span>
                      </div>
                      <FormControl>
                        <Input className={FIELD} maxLength={60} {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="seo.description"
                  render={({ field }) => (
                    <FormItem className="gap-1">
                      <div className="flex items-center justify-between">
                        <FormLabel className={LABEL}>SEO Description</FormLabel>
                        <span className="font-mono text-xs text-muted-foreground">{(field.value ?? "").length}/160</span>
                      </div>
                      <FormControl>
                        <Textarea rows={2} maxLength={160} className="bg-background p-3 text-base" {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CollapsibleContent>
          </Collapsible>

          <FormField
            control={form.control}
            name="featured"
            render={({ field }) => (
              <FormItem className="flex min-h-11 items-center justify-between gap-4 rounded-base border-2 border-border bg-background px-3">
                <FormLabel className="text-xs font-bold">Featured (pin to the top of the blog)</FormLabel>
                <Checkbox aria-label="Featured" checked={!!field.value} onCheckedChange={field.onChange} className="size-5" />
              </FormItem>
            )}
          />
        </div>
      </EditorDialog>
    </Form>
  );
}
