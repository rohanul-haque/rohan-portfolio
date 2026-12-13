"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { parseVideoUrl, VIDEO_CATEGORIES, videoCreateSchema, type VideoCreateInput, type VideoFormInput } from "@rohan/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PlayCircle } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { EditorDialog } from "@/components/dashboard/editor-dialog";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { CATEGORY_LABELS, PLATFORM_COLORS, PLATFORM_LABELS, VIDEOS_QUERY_KEY, type AdminVideo } from "@/components/dashboard/videos/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";
import { cn } from "@/lib/utils";

const LABEL = "text-xs font-bold uppercase";
const FIELD = "h-11 bg-background px-3 text-base";
const MONO = "h-11 bg-background px-3 font-mono text-sm";
const BOX = "rounded-base border-2 border-border bg-background";
const TOGGLE_ITEM = "h-9 flex-1 border-transparent bg-transparent px-3 text-xs font-bold aria-pressed:border-border aria-pressed:bg-main aria-pressed:shadow-[2px_2px_0_0_var(--border)]";

const blank = (): VideoFormInput => ({
  url: "",
  title: "",
  description: "",
  thumbnail: null,
  duration: "",
  category: undefined,
  isReel: false,
  featured: false,
  featuredOrder: undefined,
  status: "published",
  publishedAt: "",
  views: 0,
});

const toForm = (v: AdminVideo): VideoFormInput => ({
  url: v.url,
  title: v.title,
  description: v.description ?? "",
  thumbnail: v.thumbnail ?? null,
  duration: v.duration ?? "",
  category: v.category,
  isReel: v.isReel,
  featured: v.featured,
  featuredOrder: v.featuredOrder === undefined ? undefined : v.featuredOrder + 1,
  status: v.status,
  publishedAt: v.publishedAt ? v.publishedAt.slice(0, 10) : "",
  views: v.views,
});

/** Blank optional inputs mean "let the server decide"; `featuredOrder` is shown 1-based. */
const resolver: Resolver<VideoFormInput, unknown, VideoCreateInput> = (values, context, options) =>
  zodResolver(videoCreateSchema)(
    {
      ...values,
      publishedAt: values.publishedAt || undefined,
      category: values.category || undefined,
      featuredOrder: typeof values.featuredOrder === "number" && !Number.isNaN(values.featuredOrder) ? Math.max(0, values.featuredOrder - 1) : undefined,
      views: typeof values.views === "number" && !Number.isNaN(values.views) ? values.views : undefined,
    },
    context,
    options,
  );

type Props = { open: boolean; video: AdminVideo | null; onClose: () => void };

export function VideoDialog({ open, video, onClose }: Props) {
  const queryClient = useQueryClient();
  const form = useForm<VideoFormInput, unknown, VideoCreateInput>({ resolver, defaultValues: blank() });

  useEffect(() => {
    if (open) form.reset(video ? toForm(video) : blank());
  }, [open, video, form]);

  const url = useWatch({ control: form.control, name: "url" }) ?? "";
  const status = useWatch({ control: form.control, name: "status" }) ?? "published";
  const featured = useWatch({ control: form.control, name: "featured" }) ?? false;
  const custom = useWatch({ control: form.control, name: "thumbnail" });
  const parsed = useMemo(() => (/^https?:\/\//i.test(url.trim()) ? parseVideoUrl(url) : null), [url]);

  const save = useMutation({
    mutationFn: (values: VideoCreateInput) => adminApi<AdminVideo>(video ? `/videos/${video._id}` : "/videos", { method: video ? "PUT" : "POST", body: values }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: VIDEOS_QUERY_KEY });
      toast.add({ type: "success", title: video ? "Video updated" : "Video added" });
      form.reset(form.getValues());
      onClose();
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) toast.add({ type: "error", title: "Could not save video", description: err.message });
    },
  });

  const rootError = form.formState.errors.root?.server?.message;

  return (
    <Form {...form}>
      <EditorDialog
        open={open}
        onOpenChange={(next) => !next && onClose()}
        icon={PlayCircle}
        iconClassName="bg-accent-yellow"
        contentClassName="sm:max-w-[680px]"
        title="Add / Edit Video"
        subtitle="Configure video URL, custom thumbnail, duration badge, and category."
        saveLabel="Save Video"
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
            name="url"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>Video URL (YouTube / Facebook / LinkedIn / Instagram / Vimeo)</FormLabel>
                <FormControl>
                  <Input type="url" className={MONO} placeholder="https://youtu.be/…" {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {parsed ? (
            <div className={cn(BOX, "flex flex-col gap-2 p-3")}>
              <div className="flex items-center gap-2">
                <span className={cn("rounded-base border border-border px-2 py-0.5 text-xs font-bold text-main-foreground", PLATFORM_COLORS[parsed.platform])}>{PLATFORM_LABELS[parsed.platform]}</span>
                <span className="text-xs text-muted-foreground">{parsed.platform === "other" ? "Platform not recognised" : "Platform detected"}</span>
                {parsed.isReel ? <span className="rounded-base border border-border bg-background px-2 py-0.5 text-xs font-bold">Reel</span> : null}
              </div>
              {parsed.embedUrl ? (
                <div className="aspect-video w-full max-w-md overflow-hidden rounded-base border-2 border-border bg-background">
                  <iframe src={parsed.embedUrl} title="Video preview" loading="lazy" className="size-full" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
                </div>
              ) : null}
              {parsed.platform === "other" ? (
                <Alert>
                  <AlertDescription>We could not detect a platform for this link. You can still save it — the site will open it in a new tab.</AlertDescription>
                </Alert>
              ) : null}
            </div>
          ) : null}

          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>Video Title</FormLabel>
                <FormControl>
                  <Input className={FIELD} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>Description</FormLabel>
                <FormControl>
                  <Textarea rows={2} maxLength={500} className="bg-background p-3 text-base" {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="thumbnail"
            render={({ field }) => (
              <FormItem className="gap-1">
                <ImageUploader
                  compact
                  folder="videos"
                  title="Custom Thumbnail (16:9)"
                  fallbackUrl={parsed?.thumbnailUrl}
                  hint={custom ? "Using your custom image." : parsed?.thumbnailUrl ? "Using the YouTube thumbnail — upload one to override." : "1280×720px JPG or PNG recommended."}
                  value={field.value}
                  onChange={field.onChange}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Duration Badge</FormLabel>
                  <FormControl>
                    <Input className={MONO} placeholder="14:22" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Category Tag</FormLabel>
                  <FormControl>
                    <NativeSelect className="w-full" {...field} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value || undefined)}>
                      <option value="">No category</option>
                      {VIDEO_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {CATEGORY_LABELS[c]}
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
              name="featured"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <span aria-hidden="true" className={`${LABEL} hidden select-none md:block`}>
                    &nbsp;
                  </span>
                  <div className={cn(BOX, "flex h-11 items-center justify-between gap-2 px-3")}>
                    <FormLabel className={LABEL}>Featured</FormLabel>
                    <Checkbox aria-label="Featured video" checked={!!field.value} onCheckedChange={field.onChange} className="size-5" />
                  </div>
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
            <FormField
              control={form.control}
              name="featuredOrder"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Featured Position</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      disabled={!featured}
                      className={MONO}
                      placeholder="auto"
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={typeof field.value === "number" && !Number.isNaN(field.value) ? field.value : ""}
                      onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="views"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Views (manual)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      className={MONO}
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={typeof field.value === "number" && !Number.isNaN(field.value) ? field.value : ""}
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

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            <FormItem className="gap-1">
              <FormLabel className={LABEL}>Status</FormLabel>
              <ToggleGroup
                aria-label="Video status"
                value={[status]}
                onValueChange={(v) => v[0] && form.setValue("status", v[0] as "draft" | "published", { shouldDirty: true })}
                spacing={2}
                className="grid h-11 w-full grid-cols-2 rounded-base border-2 border-border bg-background p-1"
              >
                <ToggleGroupItem value="draft" className={TOGGLE_ITEM}>
                  Draft
                </ToggleGroupItem>
                <ToggleGroupItem value="published" className={TOGGLE_ITEM}>
                  Published
                </ToggleGroupItem>
              </ToggleGroup>
            </FormItem>
            <FormField
              control={form.control}
              name="isReel"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <span aria-hidden="true" className={`${LABEL} hidden select-none md:block`}>
                    &nbsp;
                  </span>
                  <div className={cn(BOX, "flex h-11 items-center justify-between gap-2 px-3")}>
                    <FormLabel className={LABEL}>Reel / Short (vertical)</FormLabel>
                    <Checkbox aria-label="Reel" checked={!!field.value} onCheckedChange={field.onChange} className="size-5" />
                  </div>
                </FormItem>
              )}
            />
          </div>
        </div>
      </EditorDialog>
    </Form>
  );
}
