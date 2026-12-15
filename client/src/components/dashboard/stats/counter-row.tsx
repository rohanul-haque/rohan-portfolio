"use client";

import { SelectField } from "@/components/common/select-field";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { COLOR_LABELS, SOURCE_LABELS, type CounterColor, type CounterDraft, type CounterSuffix } from "@/components/dashboard/stats/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { COUNTER_COLORS, COUNTER_SUFFIXES } from "@/shared";

export type CounterErrors = Partial<Record<"label" | "value", string>>;

type Props = {
  draft: CounterDraft;
  errors: CounterErrors;
  /** Live count for auto counters (`undefined` while loading). */
  liveCount: number | undefined;
  onChange: (patch: Partial<CounterDraft>) => void;
  onDelete: () => void;
};

const FIELD = "h-11 bg-background px-3 text-base";
const LABEL = "text-xs font-bold uppercase";
const ERROR = "w-fit rounded-base bg-accent-pink px-2 py-0.5 text-xs font-bold text-main-foreground";
const SUFFIX_LABELS: Record<CounterSuffix, string> = { "+": "+ (plus)", "%": "% (percent)", "": "None" };

export function CounterRow({ draft, errors, liveCount, onChange, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: draft.key });
  const auto = draft.source !== "manual";

  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("list-none", isDragging && "relative z-10 opacity-80")}>
      <div className={cn("flex flex-col gap-4 rounded-base border-2 border-border bg-background p-4 lg:flex-row lg:items-start", !draft.isVisible && "opacity-70")}>
        <div className="flex items-center gap-3">
          <Button type="button" variant="neutral" size="icon" aria-label={`Drag to reorder ${draft.label || "counter"}`} className="cursor-grab touch-none" {...attributes} {...listeners}>
            <GripVertical aria-hidden="true" />
          </Button>
          <span aria-hidden="true" className={cn("size-8 shrink-0 rounded-base border-2 border-border", COLOR_LABELS[draft.color].swatch)} />
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-12">
          <label className="flex flex-col gap-1 xl:col-span-3">
            <span className={LABEL}>Label</span>
            <Input className={FIELD} value={draft.label} maxLength={30} placeholder="Projects Built" aria-invalid={!!errors.label} onChange={(e) => onChange({ label: e.target.value })} />
            {errors.label ? <span className={ERROR}>{errors.label}</span> : null}
          </label>

          <label className="flex flex-col gap-1 xl:col-span-3">
            <span className={LABEL}>Number comes from</span>
            <SelectField
              value={draft.source}
              onValueChange={(v) => onChange({ source: v as CounterDraft["source"] })}
              options={(Object.keys(SOURCE_LABELS) as CounterDraft["source"][]).map((s) => ({ value: s, label: SOURCE_LABELS[s] }))}
              aria-label="Number comes from"
            />
          </label>

          <label className="flex flex-col gap-1 xl:col-span-2">
            <span className={LABEL}>{auto ? "Live number" : "Number"}</span>
            {auto ? (
              <Input className={cn(FIELD, "font-mono")} value={liveCount === undefined ? "…" : String(liveCount)} readOnly aria-label="Live number, calculated automatically" />
            ) : (
              <Input className={cn(FIELD, "font-mono")} type="number" inputMode="numeric" min={0} value={draft.value} aria-invalid={!!errors.value} onChange={(e) => onChange({ value: e.target.value })} />
            )}
            {errors.value ? <span className={ERROR}>{errors.value}</span> : null}
          </label>

          <label className="flex flex-col gap-1 xl:col-span-2">
            <span className={LABEL}>After the number</span>
            <SelectField
              value={draft.suffix}
              onValueChange={(v) => onChange({ suffix: v as CounterSuffix })}
              options={COUNTER_SUFFIXES.map((s) => ({ value: s, label: SUFFIX_LABELS[s] }))}
              aria-label="After the number"
            />
          </label>

          <label className="flex flex-col gap-1 xl:col-span-2">
            <span className={LABEL}>Card colour</span>
            <SelectField
              value={draft.color}
              onValueChange={(v) => onChange({ color: v as CounterColor })}
              options={COUNTER_COLORS.map((c) => ({ value: c, label: COLOR_LABELS[c].label }))}
              aria-label="Card colour"
            />
          </label>

          <div className="flex items-center gap-4 sm:col-span-2 xl:col-span-12">
            <label className="flex items-center gap-2">
              <Switch className="data-checked:bg-accent-green" checked={draft.isVisible} onCheckedChange={(v) => onChange({ isVisible: v })} aria-label={`Show ${draft.label || "counter"} on the site`} />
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
