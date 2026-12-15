"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { timelineSchema, type TimelineFormInput, type TimelineInput } from "@/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Briefcase, GraduationCap, NotebookPen } from "lucide-react";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { DatePicker } from "@/components/dashboard/date-picker";
import { EditorDialog } from "@/components/dashboard/editor-dialog";
import { TIMELINE_QUERY_KEY, type AdminTimelineEntry, type TimelineType } from "@/components/dashboard/experience/types";
import { LinesTextarea } from "@/components/dashboard/lines-textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";

const LABELS: Record<TimelineType, { ongoing: string; location: string; title: string; organization: string; highlights: string }> = {
  experience: {
    ongoing: "I currently work here",
    location: "Location & Work Type",
    title: "Role / Job Title",
    organization: "Company Name",
    highlights: "Key Highlights (One Per Line)",
  },
  education: {
    ongoing: "I am currently studying here",
    location: "Location / Program Mode",
    title: "Degree / Certification Title",
    organization: "Institution / University Name",
    highlights: "Key Highlights / Coursework (One Per Line)",
  },
};

const EMPTY = (type: TimelineType): TimelineFormInput => ({
  type,
  startDate: "",
  /** "" = not chosen yet, null = ongoing ("Present"). */
  endDate: "",
  locationLabel: "",
  title: "",
  organization: "",
  summary: "",
  highlights: [],
  isVisible: true,
});

/** Entries saved before dates existed only have text like "2023 — Present": read the years from it so editing starts close. */
function legacyDates(period: string): { startDate: string; endDate: string | null } {
  const years = period.match(/\b(19|20)\d{2}\b/g) ?? [];
  const startDate = years[0] ? `${years[0]}-01-01` : "";
  const ongoing = /present|current|now/i.test(period) || years.length < 2;
  return { startDate, endDate: ongoing ? null : `${years[years.length - 1]}-12-31` };
}

const toForm = (e: AdminTimelineEntry): TimelineFormInput => ({
  type: e.type,
  ...(e.startDate ? { startDate: e.startDate, endDate: e.endDate ?? null } : legacyDates(e.period)),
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

  const submit = form.handleSubmit((values) => save.mutate(values));

  const text = (name: "locationLabel" | "title" | "organization", label: string, mono?: boolean) => (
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
        onSave={submit}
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
            <FormField
              control={form.control}
              name="startDate"
              render={({ field, fieldState }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Start date</FormLabel>
                  <FormControl>
                    <DatePicker value={field.value} onChange={(v) => field.onChange(v)} placeholder="Pick a start date" invalid={!!fieldState.error} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="endDate"
              render={({ field, fieldState }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>End date</FormLabel>
                  <FormControl>
                    <DatePicker
                      value={field.value}
                      onChange={(v) => field.onChange(v)}
                      placeholder={field.value === null ? "Present" : "Pick an end date"}
                      disabled={field.value === null}
                      invalid={!!fieldState.error}
                    />
                  </FormControl>
                  <label className="flex w-fit cursor-pointer items-center gap-2 pt-1 text-sm">
                    <Checkbox
                      checked={field.value === null}
                      onCheckedChange={(v) => {
                        field.onChange(v ? null : "");
                        form.clearErrors("endDate");
                      }}
                    />
                    {labels.ongoing}
                  </label>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 gap-4">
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
        </div>
      </EditorDialog>
    </Form>
  );
}
