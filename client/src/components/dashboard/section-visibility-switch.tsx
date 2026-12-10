"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SECTION_KEYS } from "@rohan/shared";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";

export type SectionKey = (typeof SECTION_KEYS)[number];
type Sections = Record<SectionKey, boolean>;
type SettingsWithSections = { sections: Sections };

export const SETTINGS_QUERY_KEY = ["settings"] as const;

export function SectionVisibilitySwitch({ sectionKey, label = "Show Section" }: { sectionKey: SectionKey; label?: string }) {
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

  return (
    <div className="flex flex-wrap items-center gap-3">
      {visible === undefined ? null : (
        <StickerBadge color={visible ? "green" : "pink"}>{visible ? "Section Visible" : "Section Hidden"}</StickerBadge>
      )}
      <div className="flex items-center gap-2">
        <Label htmlFor={id}>{label}</Label>
        <Switch
          id={id}
          checked={visible ?? false}
          disabled={visible === undefined}
          onCheckedChange={(checked) => mutation.mutate(checked)}
        />
      </div>
    </div>
  );
}
