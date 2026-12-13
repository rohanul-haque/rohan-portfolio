"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { teamMemberSchema, type MediaRef, type TeamMemberFormInput, type TeamMemberInput } from "@rohan/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, Users } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { EditorDialog } from "@/components/dashboard/editor-dialog";
import { TEAM_QUERY_KEY, type AdminTeamMember } from "@/components/dashboard/team/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";
import { initials, tileColor } from "@/lib/text";
import { IMAGE_TYPES, uploadMedia, validateUpload } from "@/lib/upload-media";
import { cn } from "@/lib/utils";

/** The form adds "Display Order" (1-based position); the API orders members by a separate reorder call. */
const formSchema = teamMemberSchema.extend({ displayOrder: z.number({ error: "Enter a number" }).int("Whole number").min(1, "Start at 1") });
type FormValues = TeamMemberFormInput & { displayOrder: number };
type FormOutput = TeamMemberInput & { displayOrder: number };

const LABEL = "text-xs font-bold uppercase";
const FIELD = "h-11 bg-background px-3 text-base";
const URL_FIELD = "h-11 bg-background px-3 font-mono text-xs";

const blank = (position: number): FormValues => ({
  name: "",
  role: "",
  bio: "",
  photo: null,
  socials: { facebook: "", linkedin: "", github: "" },
  isVisible: true,
  displayOrder: position,
});

const toForm = (m: AdminTeamMember, position: number): FormValues => ({
  name: m.name,
  role: m.role,
  bio: m.bio ?? "",
  photo: m.photo ?? null,
  socials: { facebook: m.socials?.facebook ?? "", linkedin: m.socials?.linkedin ?? "", github: m.socials?.github ?? "" },
  isVisible: m.isVisible,
  displayOrder: position,
});

function PhotoField({ value, name, onChange }: { value: FormValues["photo"]; name: string; onChange: (v: MediaRef | null) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const uploading = progress !== null;
  const fallback = initials(name) || "?";

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const problem = validateUpload(file, "image");
    if (problem) return setError(problem);
    setError(null);
    setProgress(0);
    try {
      onChange(await uploadMedia(file, "team", { onProgress: setProgress }));
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Upload failed. Please try again.");
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-base border-2 border-border bg-background p-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className={cn("relative size-16 shrink-0 overflow-hidden rounded-base border-2 border-border", tileColor(name || "member"))}>
            {value ? (
              <Image src={value.url} alt="Member photo preview" fill unoptimized sizes="64px" className="object-cover object-top" />
            ) : (
              <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-heading text-2xl text-main-foreground">
                {fallback}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold">Profile Photo</div>
            <div className="text-xs text-muted-foreground">Upload portrait or leave blank for auto-initials fallback badge ({fallback}).</div>
          </div>
        </div>
        <input ref={inputRef} type="file" accept={IMAGE_TYPES.join(",")} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => pick(e.target.files?.[0])} />
        <div className="flex gap-2">
          <Button type="button" variant="neutral" className="h-11" disabled={uploading} onClick={() => inputRef.current?.click()}>
            <Upload aria-hidden="true" />
            {value ? "Replace Photo" : "Upload Photo"}
          </Button>
          {value ? (
            <Button type="button" variant="neutral" className="h-11" disabled={uploading} onClick={() => onChange(null)}>
              Remove
            </Button>
          ) : null}
        </div>
      </div>
      {uploading ? <Progress value={progress} aria-label="Upload progress" /> : null}
      {error ? (
        <Alert variant="destructive">
          <AlertDescription className="text-white">{error}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** `null` = add a new member. */
  member: AdminTeamMember | null;
  /** All members in display order (for the position and reorder-after-save). */
  members: AdminTeamMember[];
};

export function TeamDialog({ open, onOpenChange, member, members }: Props) {
  const queryClient = useQueryClient();
  const form = useForm<FormValues, unknown, FormOutput>({ resolver: zodResolver(formSchema), defaultValues: blank(members.length + 1) });

  useEffect(() => {
    if (!open) return;
    const position = member ? members.findIndex((m) => m._id === member._id) + 1 : members.length + 1;
    form.reset(member ? toForm(member, position) : blank(position));
  }, [open, member, members, form]);

  const name = useWatch({ control: form.control, name: "name" }) ?? "";
  const maxPosition = member ? members.length : members.length + 1;

  const save = useMutation({
    mutationFn: async ({ displayOrder, ...values }: FormOutput) => {
      const saved = member
        ? await adminApi<AdminTeamMember>(`/team/${member._id}`, { method: "PUT", body: values })
        : await adminApi<AdminTeamMember>("/team", { method: "POST", body: values });
      // Move to the requested position when it differs from where the member sits now.
      const ids = members.map((m) => m._id).filter((id) => id !== saved._id);
      const target = Math.min(Math.max(displayOrder, 1), ids.length + 1) - 1;
      const current = member ? members.findIndex((m) => m._id === member._id) : members.length;
      if (target !== current) {
        ids.splice(target, 0, saved._id);
        await adminApi("/team/reorder", { method: "PATCH", body: { ids } });
      }
      return saved;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: TEAM_QUERY_KEY });
      toast.add({ type: "success", title: member ? "Team member updated" : "Team member added" });
      form.reset(form.getValues());
      onOpenChange(false);
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) toast.add({ type: "error", title: "Could not save member", description: err.message });
    },
  });

  const rootError = form.formState.errors.root?.server?.message;

  const textField = (n: "name" | "role" | "socials.facebook" | "socials.linkedin" | "socials.github", label: string, opts: { mono?: boolean; type?: string } = {}) => (
    <FormField
      control={form.control}
      name={n}
      render={({ field }) => (
        <FormItem className="gap-1">
          <FormLabel className={LABEL}>{label}</FormLabel>
          <FormControl>
            <Input type={opts.type} className={opts.mono ? URL_FIELD : FIELD} {...field} value={(field.value as string | undefined) ?? ""} />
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
        icon={Users}
        iconClassName="bg-accent-yellow"
        contentClassName="sm:max-w-[680px]"
        title="Add / Edit Team Member"
        subtitle="Configure member profile, role badge, display order, and social links."
        saveLabel="Save Member"
        onSave={form.handleSubmit((values) => save.mutate(values))}
        saving={save.isPending}
        dirty={form.formState.isDirty}
      >
        <div className="flex flex-col gap-4">
          {rootError ? (
            <Alert variant="destructive">
              <AlertDescription className="text-white">{rootError}</AlertDescription>
            </Alert>
          ) : null}

          <FormField
            control={form.control}
            name="photo"
            render={({ field }) => (
              <FormItem className="gap-1">
                <PhotoField value={field.value} name={name} onChange={field.onChange} />
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {textField("name", "Full Name")}
            {textField("role", "Role / Designation Badge")}
          </div>

          <FormField
            control={form.control}
            name="bio"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className={LABEL}>Short Bio</FormLabel>
                <FormControl>
                  <Textarea rows={2} maxLength={140} className="bg-background p-3 text-base" {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="displayOrder"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={LABEL}>Display Order</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} max={maxPosition} className={`${FIELD} font-mono text-sm`} {...field} value={Number.isNaN(field.value) ? "" : field.value} onChange={(e) => field.onChange(e.target.value === "" ? NaN : Number(e.target.value))} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="isVisible"
              render={({ field }) => (
                <FormItem className="flex min-h-11 items-center justify-between gap-4 rounded-base border-2 border-border bg-background px-3">
                  <FormLabel className={LABEL}>Active Status</FormLabel>
                  <Checkbox aria-label="Active status" checked={!!field.value} onCheckedChange={field.onChange} />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {textField("socials.facebook", "Facebook URL", { mono: true, type: "url" })}
            {textField("socials.linkedin", "LinkedIn URL", { mono: true, type: "url" })}
            {textField("socials.github", "GitHub URL", { mono: true, type: "url" })}
          </div>
        </div>
      </EditorDialog>
    </Form>
  );
}
