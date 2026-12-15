"use client";

import { DashboardPagination, usePageParam } from "@/components/dashboard/dashboard-pagination";
import { DashboardEmpty, DashboardError } from "@/components/dashboard/dashboard-states";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Plus, RefreshCw } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ConfirmDelete } from "@/components/dashboard/confirm-delete";
import { SearchInput } from "@/components/common/search-input";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { StatusTabs } from "@/components/dashboard/status-tabs";
import { VideoAdminCard } from "@/components/dashboard/videos/video-admin-card";
import { VideoDialog } from "@/components/dashboard/videos/video-dialog";
import { VIDEOS_PAGE_SIZE, VIDEOS_QUERY_KEY, type AdminVideo, type AdminVideosMeta, type AdminVideosPage } from "@/components/dashboard/videos/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { adminApi, adminApiWithMeta } from "@/lib/admin-api";

const TAB_ITEMS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "featured", label: "Featured" },
  { value: "draft", label: "Drafts" },
];

export function VideosManager() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const status = searchParams.get("status") ?? "all";
  const q = searchParams.get("q") ?? "";
  const page = usePageParam();
  // `?new=1` opens the dialog straight away; afterwards it is plain state.
  const [dialog, setDialog] = useState<{ video: AdminVideo | null } | null>(() => (searchParams.get("new") === "1" ? { video: null } : null));
  const [toDelete, setToDelete] = useState<AdminVideo | null>(null);

  const { data, error, isPending } = useQuery({
    queryKey: [...VIDEOS_QUERY_KEY, status, q, page],
    queryFn: () => {
      const params = new URLSearchParams({ status, page: String(page), limit: String(VIDEOS_PAGE_SIZE) });
      if (q) params.set("q", q);
      return adminApiWithMeta<AdminVideo[], AdminVideosMeta>(`/videos?${params.toString()}`).then(({ data: items, meta }): AdminVideosPage => ({ items, meta }));
    },
    placeholderData: (prev) => prev,
  });
  const items = data?.items ?? [];

  const closeDialog = () => {
    setDialog(null);
    if (searchParams.get("new")) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("new");
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }
  };

  const remove = useMutation({
    mutationFn: (v: AdminVideo) => adminApi<void>(`/videos/${v._id}`, { method: "DELETE" }),
    onSuccess: () => {
      setToDelete(null);
      void queryClient.invalidateQueries({ queryKey: VIDEOS_QUERY_KEY });
      toast.add({ type: "success", title: "Video deleted" });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not delete video", description: err.message }),
  });

  const refresh = useMutation({
    mutationFn: () => adminApi<{ checked: number; updated: number }>("/videos/refresh", { method: "POST" }),
    onSuccess: ({ checked, updated }) => {
      void queryClient.invalidateQueries({ queryKey: VIDEOS_QUERY_KEY });
      toast.add({ type: "success", title: "Views refreshed", description: `${updated} of ${checked} videos had new numbers.` });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not refresh views", description: err.message }),
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-[28px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">Watch &amp; Learn</h1>
            <SectionVisibilitySwitch sectionKey="videos" show="chip" chipLabel="Section Visible" />
          </div>
          <p className="mt-1 text-base text-muted-foreground">Add videos by pasting a link: the thumbnail, length and views are read from it. Choose which ones are featured on the Home &amp; Videos pages.</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <SectionVisibilitySwitch sectionKey="videos" show="control" />
          <Button type="button" className="h-11 bg-accent-yellow px-4" onClick={() => setDialog({ video: null })}>
            <Plus aria-hidden="true" />
            Add Video
          </Button>
          <Button type="button" variant="neutral" className="h-11" disabled={refresh.isPending} onClick={() => refresh.mutate()}>
            <RefreshCw aria-hidden="true" className={refresh.isPending ? "animate-spin" : undefined} />
            Refresh views
          </Button>
          {/* Each video save is already live, so Stitch's "Save Changes" opens the public page instead. */}
          <Button className="h-11 px-6" render={<Link href="/videos" target="_blank" />}>
            <ExternalLink aria-hidden="true" />
            View Videos
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusTabs pills items={TAB_ITEMS} counts={data?.meta.counts} />
        <SearchInput placeholder="Search videos..." className="min-w-60 bg-secondary-background sm:w-72" />
      </div>

      {error && !data ? (
        <DashboardError what="videos" error={error} />
      ) : isPending ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      ) : items.length === 0 ? (
        <DashboardEmpty
          title={q || status !== "all" ? "No videos match this filter" : "No videos yet"}
          description={q || status !== "all" ? "Try a different search or tab." : "Use “Add Video” to paste the first link."}
        />
      ) : (
        <section aria-label="Videos" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((v) => (
            <VideoAdminCard key={v._id} video={v} onEdit={() => setDialog({ video: v })} onDelete={() => setToDelete(v)} />
          ))}
        </section>
      )}
      <DashboardPagination meta={data?.meta} noun="videos" />

      <VideoDialog open={dialog !== null} video={dialog?.video ?? null} onClose={closeDialog} />
      <ConfirmDelete
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        itemName={toDelete ? `“${toDelete.title}”` : "video"}
        description="This removes the video from the dashboard and the public Watch & Learn pages. It cannot be undone."
        onConfirm={() => toDelete && remove.mutate(toDelete)}
      />
    </div>
  );
}
