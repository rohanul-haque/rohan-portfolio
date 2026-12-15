"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { parseVideoUrl, videoCreateSchema, type VideoCreateInput, type VideoFormInput } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Loader2, PlayCircle, Timer } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { EditorDialog } from "@/components/dashboard/editor-dialog";
import { PLATFORM_COLORS, PLATFORM_LABELS, VIDEOS_QUERY_KEY, compactNumber, type AdminVideo, type VideoLookup } from "@/components/dashboard/videos/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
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

/** Thumbnail, length, views, publish date and feature position are not typed here: they come from the link or the server. */
const blank = (): VideoFormInput => ({
  url: "",
  title: "",
  category: "",
  isReel: false,
  featured: false,
  status: "published",
});

const toForm = (v: AdminVideo): VideoFormInput => ({
  url: v.url,
  title: v.title,
  category: v.category ?? "",
  isReel: v.isReel,
  featured: v.featured,
  status: v.status,
});

/** An empty category means "none". */
const resolver: Resolver<VideoFormInput, unknown, VideoCreateInput> = (values, context, options) =>
  zodResolver(videoCreateSchema)({ ...values, category: values.category?.trim() || undefined }, context, options);

/** Waits for typing to pause before the value is used (so the link is looked up once, not per keystroke). */
function useSettled(value: string, ms = 700): string {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setSettled(value), ms);
    return () => window.clearTimeout(id);
  }, [value, ms]);
  return settled;
}

type Props = { open: boolean; video: AdminVideo | null; onClose: () => void };

export function VideoDialog({ open, video, onClose }: Props) {
  const queryClient = useQueryClient();
  const form = useForm<VideoFormInput, unknown, VideoCreateInput>({ resolver, defaultValues: blank() });

  useEffect(() => {
    if (open) form.reset(video ? toForm(video) : blank());
  }, [open, video, form]);

  const url = useWatch({ control: form.control, name: "url" }) ?? "";
  const status = useWatch({ control: form.control, name: "status" }) ?? "published";
  const parsed = useMemo(() => (/^https?:\/\//i.test(url.trim()) ? parseVideoUrl(url) : null), [url]);

  // Look the link up (title, description, picture, length, views) once the pasted link settles.
  const settledUrl = useSettled(url.trim());
  const lookupWanted = open && /^https?:\/\//i.test(settledUrl) && parseVideoUrl(settledUrl).platform !== "other";
  const lookup = useQuery({
    queryKey: ["admin", "video-lookup", settledUrl],
    queryFn: () => adminApi<VideoLookup>("/videos/metadata", { method: "POST", body: { url: settledUrl } }),
    enabled: lookupWanted,
    staleTime: 5 * 60_000,
    retry: false,
  });
  const found = lookupWanted ? lookup.data : undefined;

  // Fill the title from the link, but never over what is already written.
  useEffect(() => {
    if (!found) return;
    if (found.title && !form.getValues("title")) form.setValue("title", found.title.slice(0, 120), { shouldDirty: true, shouldValidate: true });
    if (found.isReel && !form.getValues("isReel")) form.setValue("isReel", true, { shouldDirty: true });
  }, [found, form]);

  // Saved videos show what was stored; a new link shows what the lookup found.
  const unchanged = video && url.trim() === video.url;
  const shown = {
    thumbnail: unchanged ? (video.thumbnail?.url ?? video.thumbnailUrl) : (found?.thumbnailUrl ?? parsed?.thumbnailUrl),
    duration: unchanged ? video.duration : found?.duration,
    views: unchanged ? video.views : found?.views,
  };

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
  const looking = lookupWanted && lookup.isFetching;

  return (
    <Form {...form}>
      <EditorDialog
        open={open}
        onOpenChange={(next) => !next && onClose()}
        icon={PlayCircle}
        iconClassName="bg-accent-yellow"
        contentClassName="sm:max-w-[680px]"
        title="Add / Edit Video"
        subtitle="Paste a link: the title, thumbnail, length and views are read from the video itself."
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
                <FormLabel className={LABEL}>Video URL (YouTube / Facebook / Instagram / LinkedIn)</FormLabel>
                <FormControl>
                  <Input type="url" className={MONO} placeholder="https://…" {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {parsed ? (
            <div className={cn(BOX, "flex flex-col gap-3 p-3")}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("rounded-base border border-border px-2 py-0.5 text-xs font-bold text-main-foreground", PLATFORM_COLORS[parsed.platform])}>{PLATFORM_LABELS[parsed.platform]}</span>
                <span className="text-xs text-muted-foreground">{parsed.platform === "other" ? "Platform not recognised" : "Platform detected"}</span>
                {looking ? (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Loader2 aria-hidden="true" className="size-3 animate-spin" />
                    Reading details from the link…
                  </span>
                ) : null}
              </div>

              <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-[minmax(0,260px)_1fr]">
                <div className="relative aspect-video w-full overflow-hidden rounded-base border-2 border-border bg-secondary-background">
                  {shown.thumbnail ? (
                    <Image src={shown.thumbnail} alt="Thumbnail read from the video" fill unoptimized sizes="260px" className="object-cover" />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center p-2 text-center text-xs text-muted-foreground">{looking ? "Looking for a thumbnail…" : "No thumbnail found for this link"}</span>
                  )}
                </div>
                <dl className="flex flex-col gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Timer aria-hidden="true" className="size-4 text-muted-foreground" />
                    <dt className="font-bold">Length</dt>
                    <dd className="font-mono">{shown.duration || (looking ? "…" : "not available")}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <Eye aria-hidden="true" className="size-4 text-muted-foreground" />
                    <dt className="font-bold">Views</dt>
                    <dd className="font-mono">{shown.views ? compactNumber(shown.views) : looking ? "…" : "not available"}</dd>
                  </div>
                  <p className="text-xs text-muted-foreground">Read automatically from {PLATFORM_LABELS[parsed.platform]} when you save. Some platforms do not share every detail; use “Refresh views” on the Videos page to update the numbers later.</p>
                </dl>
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

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Category</FormLabel>
                  <FormControl>
                    <Input className={FIELD} maxLength={30} placeholder="Type any category, e.g. MongoDB tips" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormDescription>Optional. Write whatever fits.</FormDescription>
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
              <p className="text-xs text-muted-foreground">The publish date is set automatically when it goes live.</p>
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
