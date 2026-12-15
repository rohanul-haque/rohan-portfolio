"use client";

import { SelectField } from "@/components/common/select-field";
import { DashboardError } from "@/components/dashboard/dashboard-states";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { TagInput } from "@/components/dashboard/tag-input";
import { TechMarquee } from "@/components/sections/tech-marquee";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";
import { MARQUEE_MAX_ITEMS, marqueeUpdateSchema, type MarqueeFormInput, type MarqueeUpdateInput } from "@/shared";

const MARQUEE_KEY = ["admin", "marquee"] as const;
const FORM_ID = "marquee-form";
const LABEL = "text-sm font-bold";

const SPEED_LABELS: Record<number, string> = { 1: "Slowest", 3: "Default", 10: "Fastest" };
const SPEEDS = Array.from({ length: 10 }, (_, i) => i + 1);

const toValues = (m: MarqueeFormInput): MarqueeFormInput => ({
  items: m.items,
  speed: m.speed,
  direction: m.direction,
  pauseOnHover: m.pauseOnHover,
  separator: m.separator,
  isVisible: m.isVisible,
});

function Editor({ marquee }: { marquee: MarqueeFormInput }) {
  const queryClient = useQueryClient();
  const form = useForm<MarqueeFormInput, unknown, MarqueeUpdateInput>({ resolver: zodResolver(marqueeUpdateSchema), defaultValues: toValues(marquee) });
  const { isDirty } = form.formState;
  const live = useWatch({ control: form.control });

  // Dirty guard: warn before leaving the tab with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const save = useMutation({
    mutationFn: (values: MarqueeUpdateInput) => adminApi<MarqueeFormInput>("/marquee", { method: "PUT", body: values }),
    onSuccess: (saved) => {
      queryClient.setQueryData(MARQUEE_KEY, saved);
      form.reset(toValues(saved));
      toast.add({ type: "success", title: "Marquee saved" });
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) toast.add({ type: "error", title: "Could not save the marquee", description: err.message });
    },
  });

  /**
   * Show / hide takes effect at once, without "Save Marquee". Only the switch is published: the rest is the last
   * saved version, so half-edited words or speed never go live by accident.
   */
  const toggleVisible = useMutation({
    mutationFn: (isVisible: boolean) => {
      const saved = queryClient.getQueryData<MarqueeFormInput>(MARQUEE_KEY) ?? marquee;
      return adminApi<MarqueeFormInput>("/marquee", { method: "PUT", body: { ...toValues(saved), isVisible } });
    },
    onMutate: (isVisible) => form.setValue("isVisible", isVisible),
    onSuccess: (saved) => {
      queryClient.setQueryData(MARQUEE_KEY, saved);
      // Make the saved state the new baseline for this field only; unsaved edits elsewhere stay unsaved.
      form.resetField("isVisible", { defaultValue: saved.isVisible });
      toast.add({ type: "success", title: saved.isVisible ? "Marquee is now visible" : "Marquee is now hidden" });
    },
    onError: (err, isVisible) => {
      form.setValue("isVisible", !isVisible);
      toast.add({ type: "error", title: "Could not change the marquee", description: err.message });
    },
  });

  const rootError = form.formState.errors.root?.server?.message;

  return (
    <Form {...form}>
      <DashboardPageHeader
        title="Marquee"
        description="The scrolling technology strip on the home page: words, speed, direction, hover behaviour and separator."
        actions={
          <Button type="submit" form={FORM_ID} className="h-11 px-6" disabled={!isDirty || save.isPending}>
            {save.isPending ? <Spinner aria-hidden="true" /> : <Save aria-hidden="true" />}
            Save Marquee
          </Button>
        }
      />

      {rootError ? (
        <Alert variant="destructive">
          <AlertDescription className="text-white">{rootError}</AlertDescription>
        </Alert>
      ) : null}

      <form id={FORM_ID} noValidate onSubmit={form.handleSubmit((values) => save.mutate(values))} className="flex flex-col gap-6">
        <Card aria-label="Marquee settings" className="gap-5 bg-secondary-background p-6 [--card-spacing:--spacing(6)]">
          <FormField
            control={form.control}
            name="isVisible"
            render={({ field }) => (
              <FormItem className="grid-cols-[1fr_auto] items-center gap-x-3 border-b-2 border-border pb-4">
                <div>
                  <FormLabel className="font-heading text-xl">Show Marquee</FormLabel>
                  <FormDescription>{field.value ? "The strip is shown on the home page." : "Hidden: the home page has no strip."} Saves immediately.</FormDescription>
                </div>
                <FormControl>
                  <Switch className="data-checked:bg-accent-green" checked={!!field.value} disabled={toggleVisible.isPending} onCheckedChange={(v) => toggleVisible.mutate(v)} aria-label="Show marquee" />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="items"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>
                  Words ({field.value.length}/{MARQUEE_MAX_ITEMS})
                </FormLabel>
                <FormControl>
                  <TagInput value={field.value} onChange={field.onChange} max={MARQUEE_MAX_ITEMS} placeholder="Type a technology and press Enter" />
                </FormControl>
                <FormDescription>They scroll in this order. Up to 24 characters each. Remove a chip with its ×.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FormField
              control={form.control}
              name="speed"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Speed</FormLabel>
                  <FormControl>
                    <SelectField
                      name={field.name}
                      value={String(field.value)}
                      onValueChange={(v) => field.onChange(Number(v))}
                      options={SPEEDS.map((n) => ({ value: String(n), label: `${n}${SPEED_LABELS[n] ? ` — ${SPEED_LABELS[n]}` : ""}` }))}
                      aria-label="Speed"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="direction"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Direction</FormLabel>
                  <FormControl>
                    <SelectField
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={[
                        { value: "left", label: "Scrolls left (←)" },
                        { value: "right", label: "Scrolls right (→)" },
                      ]}
                      aria-label="Direction"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="separator"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Separator</FormLabel>
                  <FormControl>
                    <Input className="h-11 bg-background px-3 text-base" maxLength={3} placeholder="✱" {...field} />
                  </FormControl>
                  <FormDescription>Up to 3 characters between words. Empty = none.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="pauseOnHover"
              render={({ field }) => (
                <FormItem className="gap-2">
                  <FormLabel className={LABEL}>Pause on hover</FormLabel>
                  <FormControl>
                    <Switch className="data-checked:bg-accent-green" checked={!!field.value} onCheckedChange={field.onChange} aria-label="Pause on hover" />
                  </FormControl>
                  <FormDescription>{field.value ? "Stops while the pointer is over it." : "Keeps moving."}</FormDescription>
                </FormItem>
              )}
            />
          </div>
        </Card>

        <aside aria-label="Live marquee preview">
          <Card className="gap-4 bg-secondary-background p-6 [--card-spacing:--spacing(6)]">
            <div className="flex items-center justify-between gap-2 border-b-2 border-border pb-2">
              <span className="text-xs font-bold uppercase text-muted-foreground">Live Preview</span>
              <span className={`rounded-base border border-border px-1.5 py-0.5 text-xs font-bold text-main-foreground ${live.isVisible ? "bg-accent-green" : "bg-accent-pink"}`}>
                {live.isVisible ? "Visible" : "Hidden on site"}
              </span>
            </div>
            {(live.items ?? []).length === 0 ? (
              <p className="rounded-base border-2 border-dashed border-border bg-background p-8 text-center text-sm font-bold text-muted-foreground">Add a word to see the strip.</p>
            ) : (
              <div className={live.isVisible ? undefined : "opacity-50"}>
                <TechMarquee
                  marquee={{
                    items: live.items ?? [],
                    speed: live.speed ?? 3,
                    direction: live.direction ?? "left",
                    pauseOnHover: !!live.pauseOnHover,
                    separator: live.separator ?? "",
                  }}
                />
              </div>
            )}
          </Card>
        </aside>
      </form>
    </Form>
  );
}

export function MarqueeEditor() {
  const marquee = useQuery({ queryKey: MARQUEE_KEY, queryFn: () => adminApi<MarqueeFormInput>("/marquee") });

  if (marquee.isPending) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-[380px] w-full" />
        <Skeleton className="h-[160px] w-full" />
      </div>
    );
  }
  if (marquee.error || !marquee.data) {
    return (
      <DashboardError what="the marquee" error={marquee.error} />
    );
  }
  return <Editor marquee={marquee.data} />;
}
