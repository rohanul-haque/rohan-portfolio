"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDelete } from "@/components/dashboard/confirm-delete";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { TeamDialog } from "@/components/dashboard/team/team-dialog";
import { TeamMemberCard } from "@/components/dashboard/team/team-member-card";
import { TEAM_QUERY_KEY, type AdminTeamMember } from "@/components/dashboard/team/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { adminApi, AdminApiError } from "@/lib/admin-api";

function Manager({ members }: { members: AdminTeamMember[] }) {
  const queryClient = useQueryClient();
  const [localIds, setLocalIds] = useState<string[] | null>(null);
  const [dialog, setDialog] = useState<{ member: AdminTeamMember | null } | null>(null);
  const [toDelete, setToDelete] = useState<AdminTeamMember | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  /** Server order with the not-yet-saved drag order on top (stale ids dropped, new ones appended). */
  const ordered = useMemo(() => {
    if (!localIds) return members;
    const byId = new Map(members.map((m) => [m._id, m]));
    const known = new Set(localIds);
    return [...localIds.map((id) => byId.get(id)).filter((m): m is AdminTeamMember => !!m), ...members.filter((m) => !known.has(m._id))];
  }, [members, localIds]);
  const changed = ordered.some((m, i) => m._id !== members[i]?._id);

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const ids = ordered.map((m) => m._id);
    setLocalIds(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  };

  const saveOrder = useMutation({
    mutationFn: () => adminApi<AdminTeamMember[]>("/team/reorder", { method: "PATCH", body: { ids: ordered.map((m) => m._id) } }),
    onSuccess: () => {
      setLocalIds(null);
      void queryClient.invalidateQueries({ queryKey: TEAM_QUERY_KEY });
      toast.add({ type: "success", title: "Order saved" });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not save order", description: err.message }),
  });

  const remove = useMutation({
    mutationFn: (m: AdminTeamMember) => adminApi<void>(`/team/${m._id}`, { method: "DELETE" }),
    onSuccess: () => {
      setToDelete(null);
      void queryClient.invalidateQueries({ queryKey: TEAM_QUERY_KEY });
      toast.add({ type: "success", title: "Team member deleted" });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not delete member", description: err.message }),
  });

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-[28px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">Core Team</h1>
            <SectionVisibilitySwitch sectionKey="team" show="chip" chipLabel="Section Visible" />
          </div>
          <p className="mt-1 text-base text-muted-foreground">Manage collaborators, roles, social links, display order, and section visibility on your public portfolio.</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <SectionVisibilitySwitch sectionKey="team" show="control" />
          <Button type="button" className="h-11 bg-accent-yellow px-4" onClick={() => setDialog({ member: null })}>
            <UserPlus aria-hidden="true" />
            Add Team Member
          </Button>
          <Button type="button" className="h-11 px-6" disabled={!changed || saveOrder.isPending} onClick={() => saveOrder.mutate()}>
            {saveOrder.isPending ? <Spinner aria-hidden="true" /> : <Save aria-hidden="true" />}
            Save Changes
          </Button>
        </div>
      </div>

      {ordered.length === 0 ? (
        <p className="rounded-base border-2 border-dashed border-border bg-secondary-background p-10 text-center text-sm font-bold text-muted-foreground">
          No team members yet. Use “Add Team Member” to create the first one.
        </p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={ordered.map((m) => m._id)} strategy={rectSortingStrategy}>
            <ul aria-label="Core team members" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {ordered.map((m, i) => (
                <TeamMemberCard key={m._id} member={m} index={i} onEdit={() => setDialog({ member: m })} onDelete={() => setToDelete(m)} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      <TeamDialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)} member={dialog?.member ?? null} members={members} />
      <ConfirmDelete
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        itemName={toDelete ? `“${toDelete.name}”` : "member"}
        description="This removes the member (and their photo) from the public Core Team section. It cannot be undone."
        onConfirm={() => toDelete && remove.mutate(toDelete)}
      />
    </>
  );
}

export function TeamManager() {
  const { data, error, isPending } = useQuery({ queryKey: TEAM_QUERY_KEY, queryFn: () => adminApi<AdminTeamMember[]>("/team") });

  if (isPending) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      </div>
    );
  }
  if (error || !data) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="text-white">{error instanceof AdminApiError ? error.message : "Could not load the team."}</AlertDescription>
      </Alert>
    );
  }
  return <Manager members={data} />;
}
