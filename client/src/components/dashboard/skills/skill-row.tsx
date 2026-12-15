"use client";

import { useQuery } from "@tanstack/react-query";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Code, GripVertical, Trash2 } from "lucide-react";
import type { SkillDraft } from "@/components/dashboard/skills/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { resolveReactIcon } from "@/lib/react-icon";
import { cn } from "@/lib/utils";

export type RowErrors = Partial<Record<"name" | "icon" | "color", string>>;

type Props = {
  draft: SkillDraft;
  errors: RowErrors;
  onChange: (patch: Partial<SkillDraft>) => void;
  onDelete: () => void;
};

const FIELD = "h-11 bg-background px-3 text-base";
const LABEL = "text-xs font-bold uppercase";
const ERROR = "w-fit rounded-base bg-accent-pink px-2 py-0.5 text-xs font-bold text-main-foreground";

/** Resolves the typed react-icons name; `data === null` means "no such icon". */
export function useReactIcon(name: string) {
  return useQuery({ queryKey: ["react-icon", name], queryFn: () => resolveReactIcon(name), enabled: name.trim() !== "", staleTime: Infinity });
}

export function SkillRow({ draft, errors, onChange, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: draft.key });
  const icon = useReactIcon(draft.icon);
  const Icon = draft.icon.trim() === "" ? Code : (icon.data ?? null);
  const missing = draft.icon.trim() !== "" && icon.isSuccess && icon.data === null;
  const iconError = errors.icon ?? (missing ? "Not found in react-icons. Check the spelling (case matters)." : undefined);
  const validHex = /^#[0-9a-fA-F]{6}$/.test(draft.color);

  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("list-none", isDragging && "relative z-10 opacity-80")}>
      <div className={cn("flex flex-col gap-4 rounded-base border-2 border-border bg-background p-4 lg:flex-row lg:items-start", !draft.isVisible && "opacity-70")}>
        <div className="flex items-center gap-3">
          <Button type="button" variant="neutral" size="icon" aria-label={`Drag to reorder ${draft.name || "skill"}`} className="cursor-grab touch-none" {...attributes} {...listeners}>
            <GripVertical aria-hidden="true" />
          </Button>
          <span
            aria-hidden="true"
            title={draft.icon || "No icon set"}
            className={cn("flex size-14 shrink-0 items-center justify-center rounded-base border-2 border-border bg-secondary-background", missing && "border-accent-pink")}
          >
            {Icon ? <Icon className="size-8" style={validHex ? { color: draft.color } : undefined} /> : <span className="text-xs font-bold">{icon.isPending ? "…" : "?"}</span>}
          </span>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-12">
          <label className="flex flex-col gap-1 xl:col-span-3">
            <span className={LABEL}>Name</span>
            <Input className={FIELD} value={draft.name} maxLength={30} placeholder="Express.js" aria-invalid={!!errors.name} onChange={(e) => onChange({ name: e.target.value })} />
            {errors.name ? <span className={ERROR}>{errors.name}</span> : null}
          </label>

          <label className="flex flex-col gap-1 xl:col-span-4">
            <span className={LABEL}>react-icons name</span>
            <Input
              className={cn(FIELD, "font-mono text-sm")}
              value={draft.icon}
              maxLength={60}
              placeholder="SiExpress"
              spellCheck={false}
              autoCapitalize="off"
              aria-invalid={!!iconError}
              onChange={(e) => onChange({ icon: e.target.value.replace(/\s+/g, "") })}
            />
            {iconError ? <span className={ERROR}>{iconError}</span> : null}
          </label>

          <div className="flex flex-col gap-1 xl:col-span-3">
            <span className={LABEL}>Icon colour</span>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                aria-label={`Colour picker for ${draft.name || "skill"}`}
                className="h-11 w-14 shrink-0 cursor-pointer bg-background p-1"
                value={validHex ? draft.color : "#000000"}
                onChange={(e) => onChange({ color: e.target.value.toUpperCase() })}
              />
              <Input
                className={cn(FIELD, "font-mono text-sm")}
                value={draft.color}
                maxLength={7}
                placeholder="theme colour"
                spellCheck={false}
                aria-label={`Hex colour for ${draft.name || "skill"}`}
                aria-invalid={!!errors.color}
                onChange={(e) => onChange({ color: e.target.value.trim() })}
              />
            </div>
            {errors.color ? <span className={ERROR}>{errors.color}</span> : null}
          </div>

          <div className="flex items-center gap-4 sm:col-span-2 xl:col-span-2 xl:flex-col xl:items-start xl:gap-2">
            <label className="flex items-center gap-2">
              <Switch className="data-checked:bg-accent-green" checked={draft.isVisible} onCheckedChange={(v) => onChange({ isVisible: v })} aria-label={`Show ${draft.name || "skill"} on the site`} />
              <span className="text-xs font-bold uppercase">{draft.isVisible ? "Visible" : "Hidden"}</span>
            </label>
            <Button type="button" variant="neutral" size="sm" onClick={onDelete}>
              <Trash2 aria-hidden="true" />
              Remove
            </Button>
          </div>
        </div>
      </div>
    </li>
  );
}
