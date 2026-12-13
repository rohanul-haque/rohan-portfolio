"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { timelineSchema, type TimelineFormInput, type TimelineInput } from "@rohan/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Briefcase, GraduationCap, NotebookPen } from "lucide-react";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { EditorDialog } from "@/components/dashboard/editor-dialog";
import { TIMELINE_QUERY_KEY, type AdminTimelineEntry, type TimelineType } from "@/components/dashboard/experience/types";
import { LinesTextarea } from "@/components/dashboard/lines-textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";

const LABELS: Record<TimelineType, { period: string; location: string; title: string; organization: string; highlights: string }> = {
  experience: {
    period: "Period / Duration",
    location: "Location & Work Type",
    title: "Role / Job Title",
    organization: "Company Name",
    highlights: "Key Highlights (One Per Line)",
  },
  education: {
    period: "Period / Year",
    location: "Location / Program Mode",
    title: "Degree / Certification Title",
    organization: "Institution / University Name",
    highlights: "Key Highlights / Coursework (One Per Line)",
  },
};

const EMPTY = (type: TimelineType): TimelineFormInput => ({
  type,
  period: "",
  locationLabel: "",
  title: "",
  organization: "",
  summary: "",
  highlights: [],
  isVisible: true,
});

const toForm = (e: AdminTimelineEntry): TimelineFormInput => ({
  type: e.type,
  period: e.period,
  locationLabel: e.locationLabel ?? "",
  title: e.title,
  organization: e.organization,
  summary: e.summary ?? "",
  highlights: e.highlights,
  isVisible: e.isVisible,
});

const LABEL = "text-xs font-bold uppercase";
const FIELD = "h-11 bg-background px-3 text-base";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** `null` = add a new entry of `defaultType`. */
  entry: AdminTimelineEntry | null;
  defaultType: TimelineType;
};

export function TimelineDialog({ open, onOpenChange, entry, defaultType }: Props) {
  const queryClient = useQueryClient();
  const form = useForm<TimelineFormInput, unknown, TimelineInput>({
    resolver: zodResolver(timelineSchema),
    defaultValues: EMPTY(defaultType),
  });

  // Load the entry (or a blank form) every time the dialog opens.
  useEffect(() => {
    if (open) form.reset(entry ? toForm(entry) : EMPTY(defaultType));
  }, [open, entry, defaultType, form]);

  const type = useWatch({ control: form.control, name: "type" });
  const labels = LABELS[type];

  const save = useMutation({
    mutationFn: (values: TimelineInput) =>
      entry
        ? adminApi<AdminTimelineEntry>(`/timeline/${entry._id}`, { method: "PUT", body: values })
        : adminApi<AdminTimelineEntry>("/timeline", { method: "POST", body: values }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: TIMELINE_QUERY_KEY });
      toast.add({ type: "success", title: entry ? "Entry updated" : "Entry added" });
      form.reset(form.getValues());
      onOpenChange(false);
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) toast.add({ type: "error", title: "Could not save entry", description: err.message });
    },
  });

  const rootError = form.formState.errors.root?.server?.message;

  const text = (name: "period" | "locationLabel" | "title" | "organization", label: string, mono?: boolean) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="gap-1">
          <FormLabel className={LABEL}>{label}</FormLabel>
          <FormControl>
            <Input className={mono ? `${FIELD} font-mono text-sm` : FIELD} {...field} value={field.value ?? ""} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Form {...form}>
      <EditorDialog
        open={open}
        onOpenChange={onOpenChange}
        icon={NotebookPen}
        iconClassName="bg-accent-yellow"
        contentClassName="sm:max-w-[680px]"
        title="Add / Edit Timeline Entry"
        subtitle="Choose entry type below to configure work or academic details."
        saveLabel="Save Entry"
        onSave={form.handleSubmit((values) => save.mutate(values))}
        saving={save.isPending}
        dirty={form.formState.isDirty}
      >
        <div className="flex flex-col gap-4">
          <ToggleGroup
            aria-label="Timeline entry type"
            value={[type]}
            onValueChange={(v) => v[0] && form.setValue("type", v[0] as TimelineType, { shouldDirty: true })}
            spacing={2}
            className="grid w-full grid-cols-2 rounded-base border-2 border-border bg-background p-1"
          >
            <ToggleGroupItem value="experience" className="h-11 min-w-0 gap-1 border-transparent bg-transparent px-2 text-xs font-bold sm:text-sm aria-pressed:border-border aria-pressed:bg-main aria-pressed:shadow-[2px_2px_0_0_var(--border)]">
              <Briefcase aria-hidden="true" />
              Work Experience
            </ToggleGroupItem>
            <ToggleGroupItem value="education" className="h-11 min-w-0 gap-1 border-transparent bg-transparent px-2 text-xs font-bold sm:text-sm aria-pressed:border-border aria-pressed:bg-main aria-pressed:shadow-[2px_2px_0_0_var(--border)]">
              <GraduationCap aria-hidden="true" />
              Education
            </ToggleGroupItem>
          </ToggleGroup>

          {rootError ? (
            <Alert variant="destructive">
              <AlertDescription className="text-white">{rootError}</AlertDescription>
            </Alert>
          ) : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {text("period", labels.period, true)}
            {text("locationLabel", labels.location)}
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {text("title", labels.title)}
            {text("organization", labels.organization)}
          </div>
          <FormField
            control={form.control}
            name="summary"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>Summary</FormLabel>
                <FormControl>
                  <Textarea rows={2} className="bg-background p-3 text-base" {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="highlights"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>{labels.highlights}</FormLabel>
                <FormControl>
                  <LinesTextarea rows={3} className="bg-background p-3 text-base" value={field.value ?? []} onChange={field.onChange} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="isVisible"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between gap-4 rounded-base border-2 border-border bg-background p-3">
                <FormLabel className={LABEL}>Visible on public site</FormLabel>
                <Switch className="data-checked:bg-accent-green" checked={!!field.value} onCheckedChange={field.onChange} />
              </FormItem>
            )}
          />
        </div>
      </EditorDialog>
    </Form>
  );
}
