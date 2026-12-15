"use client";

import { DashboardEmpty, DashboardError } from "@/components/dashboard/dashboard-states";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Plus, Save } from "lucide-react";
import { useMemo, useState } from "react";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { SkillRow, type RowErrors } from "@/components/dashboard/skills/skill-row";
import { CATEGORY_LABELS, SKILLS_QUERY_KEY, toDraft, type AdminSkill, type SkillCategory, type SkillDraft } from "@/components/dashboard/skills/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { resolveReactIcon } from "@/lib/react-icon";
import { SKILL_CATEGORIES, skillSchema } from "@/shared";

const ICONS_SITE = "https://react-icons.github.io/react-icons/";

const body = (d: SkillDraft) => ({ name: d.name, category: d.category, icon: d.icon, color: d.color, isVisible: d.isVisible });
const sameContent = (a: SkillDraft, b: SkillDraft) => JSON.stringify(body(a)) === JSON.stringify(body(b));

/** Field errors for one row, from the shared schema (the same rules the server applies). */
function validate(d: SkillDraft, showRequired: boolean): RowErrors {
  const result = skillSchema.safeParse(body(d));
  if (result.success) return {};
  const errors: RowErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if ((field === "name" || field === "icon" || field === "color") && !errors[field]) {
      if (field === "name" && d.name === "" && !showRequired) continue;
      errors[field] = issue.message;
    }
  }
  return errors;
}

function Editor({ skills, tab, setTab }: { skills: AdminSkill[]; tab: SkillCategory; setTab: (c: SkillCategory) => void }) {
  const queryClient = useQueryClient();
  const initial = useMemo(() => skills.map(toDraft), [skills]);
  const [drafts, setDrafts] = useState<SkillDraft[]>(initial);
  const [removed, setRemoved] = useState<string[]>([]);
  const [attempted, setAttempted] = useState(false);
  const [missingIcons, setMissingIcons] = useState<Set<string>>(new Set());
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const initialByKey = useMemo(() => new Map(initial.map((d) => [d.key, d])), [initial]);
  const dirty =
    removed.length > 0 ||
    drafts.length !== initial.length - removed.length ||
    drafts.some((d) => !d._id || !sameContent(d, initialByKey.get(d.key) ?? d)) ||
    // order: compare each category's sequence with the saved one
    SKILL_CATEGORIES.some((c) => drafts.filter((d) => d.category === c).map((d) => d.key).join() !== initial.filter((d) => d.category === c && !removed.includes(d.key)).map((d) => d.key).join());

  const patch = (key: string, change: Partial<SkillDraft>) => setDrafts((all) => all.map((d) => (d.key === key ? { ...d, ...change } : d)));
  const add = () => setDrafts((all) => [...all, { key: crypto.randomUUID(), category: tab, name: "", icon: "", color: "", isVisible: true }]);
  const remove = (d: SkillDraft) => {
    setDrafts((all) => all.filter((x) => x.key !== d.key));
    if (d._id) setRemoved((ids) => [...ids, d._id as string]);
  };

  const onDragEnd = (category: SkillCategory) => ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setDrafts((all) => {
      const keys = all.filter((d) => d.category === category).map((d) => d.key);
      const moved = arrayMove(keys, keys.indexOf(String(active.id)), keys.indexOf(String(over.id)));
      const byKey = new Map(all.map((d) => [d.key, d]));
      let next = 0;
      // Put the category's rows back into the slots they occupied, in the new order.
      return all.map((d) => (d.category === category ? (byKey.get(moved[next++] as string) as SkillDraft) : d));
    });
  };

  const save = useMutation({
    mutationFn: async () => {
      // 1. Every pasted icon name must exist in react-icons.
      const names = [...new Set(drafts.map((d) => d.icon.trim()).filter(Boolean))];
      const found = await Promise.all(names.map(async (n) => [n, (await resolveReactIcon(n)) !== null] as const));
      const missing = new Set(found.filter(([, ok]) => !ok).map(([n]) => n));
      if (missing.size > 0) {
        setMissingIcons(missing);
        throw new AdminApiError(400, "VALIDATION_ERROR", `Icon not found: ${[...missing].join(", ")}`);
      }
      // 2. Deletes, edits, creates (in row order so new skills land in the order shown).
      for (const id of removed) await adminApi<void>(`/skills/${id}`, { method: "DELETE" });
      const ids = new Map<string, string>();
      for (const d of drafts) {
        if (d._id) {
          if (!sameContent(d, initialByKey.get(d.key) ?? d)) await adminApi(`/skills/${d._id}`, { method: "PUT", body: body(d) });
          ids.set(d.key, d._id);
        } else {
          const created = await adminApi<AdminSkill>("/skills", { method: "POST", body: body(d) });
          ids.set(d.key, created._id);
        }
      }
      // 3. Final order, one request per category.
      for (const c of SKILL_CATEGORIES) {
        const list = drafts.filter((d) => d.category === c).map((d) => ids.get(d.key) as string);
        if (list.length > 0) await adminApi("/skills/reorder", { method: "PATCH", body: { ids: list } });
      }
    },
    onSuccess: async () => {
      setRemoved([]);
      setAttempted(false);
      setMissingIcons(new Set());
      await queryClient.invalidateQueries({ queryKey: SKILLS_QUERY_KEY });
      toast.add({ type: "success", title: "Skills saved" });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not save skills", description: err.message }),
  });

  const errorsFor = (d: SkillDraft): RowErrors => {
    const errors = validate(d, attempted);
    if (!errors.icon && missingIcons.has(d.icon.trim())) errors.icon = "Not found in react-icons. Check the spelling (case matters).";
    return errors;
  };
  const hasErrors = drafts.some((d) => Object.keys(validate(d, true)).length > 0);

  const onSave = () => {
    setAttempted(true);
    if (hasErrors) {
      const first = drafts.find((d) => Object.keys(validate(d, true)).length > 0);
      if (first) setTab(first.category);
      toast.add({ type: "error", title: "Fix the highlighted fields first" });
      return;
    }
    save.mutate();
  };

  return (
    <>
      <DashboardPageHeader
        title="Skills"
        description="Manage the My Skills section: add a skill, paste its react-icons name, pick a colour, drag to reorder."
        actions={
          <>
            <SectionVisibilitySwitch sectionKey="skills" show="both" label="Show Section" />
            <Button type="button" className="h-11 px-6" disabled={!dirty || save.isPending} onClick={onSave}>
              {save.isPending ? <Spinner aria-hidden="true" /> : <Save aria-hidden="true" />}
              Save Skills
            </Button>
          </>
        }
      />

      <Alert>
        <AlertDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>
            Find a logo on react-icons, copy its <b>component name</b> (for example <code className="font-mono">SiExpress</code>, <code className="font-mono">FaHtml5</code>) and paste it below. The
            icon package is imported automatically.
          </span>
          <a href={ICONS_SITE} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold underline underline-offset-4">
            Open react-icons
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
        </AlertDescription>
      </Alert>

      <Tabs value={tab} onValueChange={(v) => setTab(v as SkillCategory)}>
        <TabsList>
          {SKILL_CATEGORIES.map((c) => (
            <TabsTrigger key={c} value={c}>
              {CATEGORY_LABELS[c]} ({drafts.filter((d) => d.category === c).length})
            </TabsTrigger>
          ))}
        </TabsList>

        {SKILL_CATEGORIES.map((c) => {
          const rows = drafts.filter((d) => d.category === c);
          return (
            <TabsContent key={c} value={c} className="mt-4 flex flex-col gap-4">
              {rows.length === 0 ? (
                <DashboardEmpty title={`No ${CATEGORY_LABELS[c]} skills yet`} description="Use “Add skill” to create the first one." />
              ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd(c)}>
                  <SortableContext items={rows.map((d) => d.key)} strategy={verticalListSortingStrategy}>
                    <ul aria-label={`${CATEGORY_LABELS[c]} skills`} className="flex flex-col gap-3">
                      {rows.map((d) => (
                        <SkillRow key={d.key} draft={d} errors={errorsFor(d)} onChange={(change) => patch(d.key, change)} onDelete={() => remove(d)} />
                      ))}
                    </ul>
                  </SortableContext>
                </DndContext>
              )}
              <Button type="button" variant="neutral" className="h-11 w-fit" onClick={add}>
                <Plus aria-hidden="true" />
                Add skill
              </Button>
            </TabsContent>
          );
        })}
      </Tabs>
    </>
  );
}

export function SkillsEditor() {
  // The tab lives here so it survives the re-mount that follows every save.
  const [tab, setTab] = useState<SkillCategory>("frontend");
  const { data, error, isPending, dataUpdatedAt } = useQuery({ queryKey: SKILLS_QUERY_KEY, queryFn: () => adminApi<AdminSkill[]>("/skills") });

  if (isPending) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }
  if (error || !data) {
    return (
      <DashboardError what="the skills" error={error} />
    );
  }
  // Re-mount after every refetch so the drafts restart from the saved state.
  return <Editor key={dataUpdatedAt} skills={data} tab={tab} setTab={setTab} />;
}
