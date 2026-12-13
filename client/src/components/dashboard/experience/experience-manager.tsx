"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Save } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDelete } from "@/components/dashboard/confirm-delete";
import { TimelineDialog } from "@/components/dashboard/experience/timeline-dialog";
import { TimelineListCard } from "@/components/dashboard/experience/timeline-list-card";
import { TIMELINE_QUERY_KEY, type AdminTimeline, type AdminTimelineEntry, type TimelineType } from "@/components/dashboard/experience/types";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { adminApi, AdminApiError } from "@/lib/admin-api";

const TYPES: TimelineType[] = ["experience", "education"];
type LocalOrder = Partial<Record<TimelineType, string[]>>;

function Manager({ data }: { data: AdminTimeline }) {
  const queryClient = useQueryClient();
  const [local, setLocal] = useState<LocalOrder>({});
  const [dialog, setDialog] = useState<{ entry: AdminTimelineEntry | null; type: TimelineType } | null>(null);
  const [toDelete, setToDelete] = useState<AdminTimelineEntry | null>(null);

  /** Server order, with the not-yet-saved drag order applied on top (stale ids dropped, new ones appended). */
  const lists = useMemo(() => {
    const result = {} as Record<TimelineType, AdminTimelineEntry[]>;
    for (const type of TYPES) {
      const server = data[type];
      const ids = local[type];
      if (!ids) {
        result[type] = server;
        continue;
      }
      const byId = new Map(server.map((e) => [e._id, e]));
      const ordered = ids.map((id) => byId.get(id)).filter((e): e is AdminTimelineEntry => !!e);
      const known = new Set(ids);
      result[type] = [...ordered, ...server.filter((e) => !known.has(e._id))];
    }
    return result;
  }, [data, local]);

  const changed = TYPES.filter((t) => lists[t].some((e, i) => e._id !== data[t][i]?._id));

  const saveOrder = useMutation({
    mutationFn: async () => {
      for (const type of changed) {
        await adminApi<AdminTimeline>("/timeline/reorder", { method: "PATCH", body: { ids: lists[type].map((e) => e._id) } });
      }
    },
    onSuccess: () => {
      setLocal({});
      void queryClient.invalidateQueries({ queryKey: TIMELINE_QUERY_KEY });
      toast.add({ type: "success", title: "Order saved" });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not save order", description: err.message }),
  });

  const remove = useMutation({
    mutationFn: (entry: AdminTimelineEntry) => adminApi<void>(`/timeline/${entry._id}`, { method: "DELETE" }),
    onSuccess: () => {
      setToDelete(null);
      void queryClient.invalidateQueries({ queryKey: TIMELINE_QUERY_KEY });
      toast.add({ type: "success", title: "Entry deleted" });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not delete entry", description: err.message }),
  });

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-[28px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">Experience &amp; Education</h1>
            <SectionVisibilitySwitch sectionKey="journey" show="chip" chipLabel="Section Visible" />
          </div>
          <p className="mt-1 text-base text-muted-foreground">
            Manage work history, academic degrees, key highlights, and section visibility on your public Home &amp; About pages.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <SectionVisibilitySwitch sectionKey="journey" show="control" />
          <Button type="button" className="h-11 bg-accent-yellow px-4" onClick={() => setDialog({ entry: null, type: "experience" })}>
            <Plus aria-hidden="true" />
            Add Entry
          </Button>
          <Button type="button" className="h-11 px-6" disabled={changed.length === 0 || saveOrder.isPending} onClick={() => saveOrder.mutate()}>
            {saveOrder.isPending ? <Spinner aria-hidden="true" /> : <Save aria-hidden="true" />}
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {TYPES.map((type) => (
          <TimelineListCard
            key={type}
            type={type}
            entries={lists[type]}
            onReorder={(ids) => setLocal((prev) => ({ ...prev, [type]: ids }))}
            onEdit={(entry) => setDialog({ entry, type })}
            onDelete={setToDelete}
          />
        ))}
      </div>

      <TimelineDialog
        open={dialog !== null}
        onOpenChange={(open) => !open && setDialog(null)}
        entry={dialog?.entry ?? null}
        defaultType={dialog?.type ?? "experience"}
      />
      <ConfirmDelete
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        itemName={toDelete ? `“${toDelete.title}”` : "entry"}
        description="This removes the entry from the public Journey section. It cannot be undone."
        onConfirm={() => toDelete && remove.mutate(toDelete)}
      />
    </>
  );
}

export function ExperienceManager() {
  const { data, error, isPending } = useQuery({ queryKey: TIMELINE_QUERY_KEY, queryFn: () => adminApi<AdminTimeline>("/timeline") });

  if (isPending) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }
  if (error || !data) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="text-white">{error instanceof AdminApiError ? error.message : "Could not load timeline entries."}</AlertDescription>
      </Alert>
    );
  }
  return <Manager data={data} />;
}
