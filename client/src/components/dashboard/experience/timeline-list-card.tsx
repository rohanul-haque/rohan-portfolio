"use client";

import { DashboardEmpty } from "@/components/dashboard/dashboard-states";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GraduationCap, GripVertical, Pencil, Trash2, Briefcase } from "lucide-react";
import type { AdminTimelineEntry, TimelineType } from "@/components/dashboard/experience/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const COPY: Record<TimelineType, { title: string; label: string; empty: string; icon: typeof Briefcase; tile: string; count: string }> = {
  experience: {
    title: "Work Experience",
    label: "Work experience entries",
    empty: "No work entries yet",
    icon: Briefcase,
    tile: "bg-main",
    count: "bg-accent-yellow",
  },
  education: {
    title: "Education & Certifications",
    label: "Education and certification entries",
    empty: "No education entries yet",
    icon: GraduationCap,
    tile: "bg-accent-pink",
    count: "bg-accent-pink",
  },
};

const CHIP = "rounded-base border border-border px-2 py-0.5 text-xs font-bold text-main-foreground";

type RowProps = { entry: AdminTimelineEntry; index: number; onEdit: () => void; onDelete: () => void };

function Row({ entry, index, onEdit, onDelete }: RowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: entry._id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("list-none", isDragging && "relative z-10 opacity-80")}
    >
      <article className={cn("flex flex-col gap-1 rounded-base border-2 border-border bg-background p-4", !entry.isVisible && "opacity-70")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={cn(CHIP, "font-mono", index % 2 === 0 ? "bg-accent-yellow" : "bg-main")}>{entry.period}</span>
          {entry.locationLabel ? <span className="text-xs font-bold text-muted-foreground">{entry.locationLabel}</span> : null}
        </div>
        <h3 className="mt-1 font-heading text-lg/7 font-bold">
          {entry.title} — {entry.organization}
        </h3>
        {entry.summary ? <p className="text-sm text-muted-foreground">{entry.summary}</p> : null}
        {entry.highlights.length > 0 ? (
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">
            {entry.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        ) : null}
        <div className="mt-1 flex items-center justify-between gap-2 border-t border-border/40 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={`Drag to reorder ${entry.title}`}
              className="flex size-11 cursor-grab touch-none items-center justify-center rounded-base border-2 border-transparent hover:border-border focus-visible:outline-2 focus-visible:outline-offset-2 active:cursor-grabbing"
              {...attributes}
              {...listeners}
            >
              <GripVertical aria-hidden="true" className="size-4" />
            </button>
            <span className={cn(CHIP, entry.isVisible ? "bg-accent-green" : "bg-accent-pink")}>{entry.isVisible ? "Visible" : "Hidden"}</span>
          </div>
          <div className="flex items-center gap-1">
            <Button type="button" variant="neutral" className="h-11 px-2 text-xs" onClick={onEdit}>
              <Pencil aria-hidden="true" className="size-4" />
              Edit
            </Button>
            <Button type="button" size="icon-lg" className="bg-accent-pink text-main-foreground" aria-label={`Delete ${entry.title}`} onClick={onDelete}>
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
        </div>
      </article>
    </li>
  );
}

type Props = {
  type: TimelineType;
  entries: AdminTimelineEntry[];
  onReorder: (ids: string[]) => void;
  onEdit: (entry: AdminTimelineEntry) => void;
  onDelete: (entry: AdminTimelineEntry) => void;
};

export function TimelineListCard({ type, entries, onReorder, onEdit, onDelete }: Props) {
  const copy = COPY[type];
  const Icon = copy.icon;
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const ids = entries.map((e) => e._id);
    onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  };

  return (
    <Card aria-label={copy.label} className="gap-4 bg-secondary-background p-6 [--card-spacing:--spacing(6)]">
      <div className="flex items-center justify-between border-b-2 border-border pb-2">
        <div className="flex items-center gap-2">
          <span className={cn("flex size-8 items-center justify-center rounded-base border-2 border-border text-main-foreground", copy.tile)}>
            <Icon aria-hidden="true" className="size-[18px]" />
          </span>
          <h2 className="font-heading text-[22px]/7">{copy.title}</h2>
        </div>
        <span className={cn(CHIP, "shrink-0 whitespace-nowrap tabular-nums", copy.count)}>
          {entries.length} {entries.length === 1 ? "Entry" : "Entries"}
        </span>
      </div>

      {entries.length === 0 ? (
        <DashboardEmpty title={copy.empty} description="Use “Add” above to create the first one." />
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={entries.map((e) => e._id)} strategy={verticalListSortingStrategy}>
            <ul className="flex flex-col gap-4">
              {entries.map((entry, i) => (
                <Row key={entry._id} entry={entry} index={i} onEdit={() => onEdit(entry)} onDelete={() => onDelete(entry)} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </Card>
  );
}
