"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SECTION_KEYS } from "@rohan/shared";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

export type SectionKey = (typeof SECTION_KEYS)[number];
type Sections = Record<SectionKey, boolean>;
type SettingsWithSections = { sections: Sections };

export const SETTINGS_QUERY_KEY = ["settings"] as const;

type Props = {
  sectionKey: SectionKey;
  label?: string;
  /** When set, renders the whole card header row: title + status chip on the left, the switch on the right. */
  title?: string;
  /** Render only the status chip, only the switch, or both (default). */
  show?: "chip" | "control" | "both";
  /** Chip text when visible, e.g. "Section Visible" (default "Visible"). */
  chipLabel?: string;
};

export function SectionVisibilitySwitch({ sectionKey, label = "Show Section", title, show = "both", chipLabel = "Visible" }: Props) {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: () => adminApi<SettingsWithSections>("/settings"),
  });

  const mutation = useMutation({
    mutationFn: (visible: boolean) =>
      adminApi<Sections>("/settings/sections", { method: "PATCH", body: { key: sectionKey, visible } }),
    onMutate: async (visible) => {
      await queryClient.cancelQueries({ queryKey: SETTINGS_QUERY_KEY });
      const previous = queryClient.getQueryData<SettingsWithSections>(SETTINGS_QUERY_KEY);
      if (previous) {
        queryClient.setQueryData<SettingsWithSections>(SETTINGS_QUERY_KEY, {
          ...previous,
          sections: { ...previous.sections, [sectionKey]: visible },
        });
      }
      return { previous };
    },
    onError: (err, _visible, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(SETTINGS_QUERY_KEY, ctx.previous);
      toast.add({ type: "error", title: "Could not update visibility", description: err.message });
    },
    onSuccess: (sections, visible) => {
      queryClient.setQueryData<SettingsWithSections>(SETTINGS_QUERY_KEY, (old) => (old ? { ...old, sections } : old));
      toast.add({ type: "success", title: visible ? "Section is now visible" : "Section is now hidden" });
    },
  });

  const visible = data?.sections[sectionKey];
  const id = `section-visibility-${sectionKey}`;

  const chip =
    visible === undefined ? null : (
      <span
        className={cn(
          "rounded-base border border-border px-2 py-0.5 text-xs font-bold text-main-foreground",
          visible ? "bg-accent-green" : "bg-accent-pink",
        )}
      >
        {visible ? chipLabel : chipLabel.replace("Visible", "Hidden")}
      </span>
    );
  const control = (
    <div className="flex min-h-11 items-center gap-2 rounded-base border-2 border-border bg-background px-2 shadow-[2px_2px_0_0_var(--border)]">
      <Label htmlFor={id} className="text-xs font-bold uppercase">
        {label}
      </Label>
      <Switch
        id={id}
        className="data-checked:bg-accent-green"
        checked={visible ?? false}
        disabled={visible === undefined}
        onCheckedChange={(checked) => mutation.mutate(checked)}
      />
    </div>
  );

  if (title) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border pb-2">
        <div className="flex items-center gap-2">
          <h2 className="font-heading text-[22px]/7">{title}</h2>
          {chip}
        </div>
        {control}
      </div>
    );
  }
  if (show === "chip") return chip;
  if (show === "control") return control;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {chip}
      {control}
    </div>
  );
}
