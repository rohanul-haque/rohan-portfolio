"use client";

import { DashboardEmpty, DashboardError } from "@/components/dashboard/dashboard-states";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Save } from "lucide-react";
import { useMemo, useState } from "react";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { CounterRow, type CounterErrors } from "@/components/dashboard/stats/counter-row";
import { COUNTERS_QUERY_KEY, LIVE_COUNTS_QUERY_KEY, toBody, toDraft, type AdminCounter, type CounterDraft, type CounterSource } from "@/components/dashboard/stats/types";
import { Stats } from "@/components/sections/stats";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { adminApi, adminApiWithMeta } from "@/lib/admin-api";
import { counterSchema, MAX_COUNTERS } from "@/shared";
import type { Counter } from "@/types/api";

type LiveCounts = Record<CounterSource, number>;

const sameContent = (a: CounterDraft, b: CounterDraft) => JSON.stringify(toBody(a)) === JSON.stringify(toBody(b));

/** The number of published items per source, read from the list endpoints' tab counts. */
async function fetchLiveCounts(): Promise<LiveCounts> {
  const one = async (path: string) => (await adminApiWithMeta<unknown[], { counts: { published: number } }>(`/${path}?limit=1`)).meta.counts.published;
  const [projects, posts, videos] = await Promise.all([one("projects"), one("posts"), one("videos")]);
  return { projects, posts, videos };
}

function validate(d: CounterDraft, showRequired: boolean): CounterErrors {
  const result = counterSchema.safeParse(toBody(d));
  if (result.success) return {};
  const errors: CounterErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (field === "label" && !errors.label && (d.label !== "" || showRequired)) errors.label = issue.message;
    if (field === "value" && !errors.value && d.source === "manual") errors.value = "Enter a number from 0 up";
  }
  return errors;
}

function Editor({ counters, live }: { counters: AdminCounter[]; live: LiveCounts | undefined }) {
  const queryClient = useQueryClient();
  const initial = useMemo(() => counters.map(toDraft), [counters]);
  const [drafts, setDrafts] = useState<CounterDraft[]>(initial);
  const [removed, setRemoved] = useState<string[]>([]);
  const [attempted, setAttempted] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const initialByKey = useMemo(() => new Map(initial.map((d) => [d.key, d])), [initial]);
  const dirty =
    removed.length > 0 ||
    drafts.some((d) => !d._id || !sameContent(d, initialByKey.get(d.key) ?? d)) ||
    drafts.map((d) => d.key).join() !== initial.filter((d) => !removed.includes(d.key)).map((d) => d.key).join();

  const patch = (key: string, change: Partial<CounterDraft>) => setDrafts((all) => all.map((d) => (d.key === key ? { ...d, ...change } : d)));
  const add = () => setDrafts((all) => [...all, { key: crypto.randomUUID(), label: "", source: "manual", value: "0", suffix: "+", color: "main", isVisible: true }]);
  const remove = (d: CounterDraft) => {
    setDrafts((all) => all.filter((x) => x.key !== d.key));
    if (d._id) setRemoved((ids) => [...ids, d._id as string]);
  };
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setDrafts((all) => {
      const keys = all.map((d) => d.key);
      const moved = arrayMove(keys, keys.indexOf(String(active.id)), keys.indexOf(String(over.id)));
      const byKey = new Map(all.map((d) => [d.key, d]));
      return moved.map((k) => byKey.get(k) as CounterDraft);
    });
  };

  const save = useMutation({
    mutationFn: async () => {
      for (const id of removed) await adminApi<void>(`/counters/${id}`, { method: "DELETE" });
      const ids: string[] = [];
      for (const d of drafts) {
        if (d._id) {
          if (!sameContent(d, initialByKey.get(d.key) ?? d)) await adminApi(`/counters/${d._id}`, { method: "PUT", body: toBody(d) });
          ids.push(d._id);
        } else {
          ids.push((await adminApi<AdminCounter>("/counters", { method: "POST", body: toBody(d) }))._id);
        }
      }
      if (ids.length > 0) await adminApi("/counters/reorder", { method: "PATCH", body: { ids } });
    },
    onSuccess: async () => {
      setRemoved([]);
      setAttempted(false);
      await queryClient.invalidateQueries({ queryKey: COUNTERS_QUERY_KEY });
      toast.add({ type: "success", title: "Stats saved" });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not save stats", description: err.message }),
  });

  const hasErrors = drafts.some((d) => Object.keys(validate(d, true)).length > 0);
  const onSave = () => {
    setAttempted(true);
    if (hasErrors) return toast.add({ type: "error", title: "Fix the highlighted fields first" });
    save.mutate();
  };

  /** What the public strip will show: visible counters, auto ones with their live number. */
  const previewCounters: Counter[] = drafts
    .filter((d) => d.isVisible && d.label.trim() !== "")
    .map((d, order) => ({
      label: d.label.trim(),
      value: d.source === "manual" ? Number(d.value) || 0 : (live?.[d.source] ?? 0),
      suffix: d.suffix,
      autoSource: d.source === "manual" ? null : d.source,
      color: d.color,
      order,
    }));

  return (
    <>
      <DashboardPageHeader
        title="Stats"
        description="The big-number cards under the hero. Some numbers count your published content by themselves; the rest you type."
        actions={
          <>
            <SectionVisibilitySwitch sectionKey="stats" show="both" label="Show Section" />
            <Button type="button" variant="neutral" className="h-11" disabled={drafts.length >= MAX_COUNTERS} onClick={add}>
              <Plus aria-hidden="true" />
              Add stat
            </Button>
            <Button type="button" className="h-11 px-6" disabled={!dirty || save.isPending} onClick={onSave}>
              {save.isPending ? <Spinner aria-hidden="true" /> : <Save aria-hidden="true" />}
              Save Stats
            </Button>
          </>
        }
      />

      <Alert>
        <AlertDescription>
          <p>
            Up to {MAX_COUNTERS} stats ({drafts.length} now). Choose <b>Auto</b> and the number follows your published projects, blog posts or videos; choose <b>Manual</b> for numbers like years
            of experience or happy clients, which you change yourself. Drag to reorder.
          </p>
        </AlertDescription>
      </Alert>

      {drafts.length === 0 ? (
        <DashboardEmpty title="No stats yet" description="Use “Add stat” to create the first one." />
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={drafts.map((d) => d.key)} strategy={verticalListSortingStrategy}>
            <ul aria-label="Stats" className="flex flex-col gap-3">
              {drafts.map((d) => (
                <CounterRow
                  key={d.key}
                  draft={d}
                  errors={validate(d, attempted)}
                  liveCount={d.source === "manual" ? undefined : live?.[d.source]}
                  onChange={(change) => patch(d.key, change)}
                  onDelete={() => remove(d)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      <aside aria-label="Live preview">
        <Card className="gap-2 bg-secondary-background p-6 [--card-spacing:--spacing(6)]">
          <div className="flex items-center justify-between gap-2 border-b-2 border-border pb-2">
            <span className="text-xs font-bold uppercase text-muted-foreground">Live Preview</span>
            <span className="rounded-base border border-border bg-main px-1.5 py-0.5 text-xs font-bold text-main-foreground">Synced</span>
          </div>
          {previewCounters.length === 0 ? (
            <p className="rounded-base border-2 border-dashed border-border bg-background p-8 text-center text-sm font-bold text-muted-foreground">No visible stats: the strip is hidden on the site.</p>
          ) : (
            <Stats counters={previewCounters} />
          )}
        </Card>
      </aside>
    </>
  );
}

export function StatsEditor() {
  const counters = useQuery({ queryKey: COUNTERS_QUERY_KEY, queryFn: () => adminApi<AdminCounter[]>("/counters") });
  const live = useQuery({ queryKey: LIVE_COUNTS_QUERY_KEY, queryFn: fetchLiveCounts, staleTime: 30_000 });

  if (counters.isPending) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }
  if (counters.error || !counters.data) {
    return (
      <DashboardError what="the stats" error={counters.error} />
    );
  }
  // Re-mount after every refetch so the drafts restart from the saved state.
  return <Editor key={counters.dataUpdatedAt} counters={counters.data} live={live.data} />;
}
