"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { contactSettingsSchema, type ContactSettingsInput } from "@rohan/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { SETTINGS_QUERY_KEY } from "@/components/dashboard/section-visibility-switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";

export const CONTACT_FORM_ID = "contact-settings-form";

type SettingsWithContact = { contact?: Partial<ContactSettingsInput> };

const EMPTY: ContactSettingsInput = { email: "", phone: "", location: "", timezoneLabel: "", responseSla: "", availabilityLabel: "", bookingUrl: "" };

/** "Public Contact Section Settings" — saved by the header's "Save Contact Info" button (`form` attribute). */
export function ContactSettingsCard({ onSavingChange }: { onSavingChange?: (saving: boolean) => void }) {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery({ queryKey: SETTINGS_QUERY_KEY, queryFn: () => adminApi<SettingsWithContact>("/settings") });
  const form = useForm<ContactSettingsInput>({ resolver: zodResolver(contactSettingsSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (data?.contact && !form.formState.isDirty) form.reset({ ...EMPTY, ...data.contact });
  }, [data, form]);

  const save = useMutation({
    mutationFn: (values: ContactSettingsInput) => adminApi<ContactSettingsInput>("/settings/contact", { method: "PUT", body: values }),
    onSuccess: (contact) => {
      form.reset({ ...EMPTY, ...contact });
      void queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
      toast.add({ type: "success", title: "Contact info saved" });
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) toast.add({ type: "error", title: "Could not save contact info", description: err.message });
    },
  });
  useEffect(() => onSavingChange?.(save.isPending), [save.isPending, onSavingChange]);

  const rootError = form.formState.errors.root?.server?.message;

  return (
    <section aria-label="Public contact section settings" className="flex flex-col gap-4 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border pb-3">
        <div>
          <h2 className="font-heading text-xl/7">Public Contact Section Settings</h2>
          <p className="text-sm text-muted-foreground">Details displayed on your Home contact block and dedicated Contact page.</p>
        </div>
        <span className="rounded-base border border-border bg-accent-green px-2 py-0.5 text-xs font-bold text-main-foreground">Synced Live</span>
      </div>
      {isPending ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <Form {...form}>
          <form id={CONTACT_FORM_ID} noValidate onSubmit={form.handleSubmit((v) => save.mutate(v))} className="flex flex-col gap-4">
            {rootError ? (
              <Alert variant="destructive">
                <AlertDescription className="text-white">{rootError}</AlertDescription>
              </Alert>
            ) : null}
            <div className="grid gap-4 md:grid-cols-3">
              <Field name="email" label="Public Contact Email" mono type="email" form={form} />
              <Field name="location" label="Location Label" form={form} />
              <Field name="responseSla" label="Response SLA" form={form} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Field name="availabilityLabel" label="Availability Status Pill" form={form} />
              <Field name="bookingUrl" label="Booking / Calendly URL" mono form={form} />
            </div>
          </form>
        </Form>
      )}
    </section>
  );
}

type FieldName = "email" | "location" | "responseSla" | "availabilityLabel" | "bookingUrl";

function Field({ name, label, mono, type, form }: { name: FieldName; label: string; mono?: boolean; type?: string; form: ReturnType<typeof useForm<ContactSettingsInput>> }) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-xs uppercase">{label}</FormLabel>
          <FormControl>
            <Input type={type} className={mono ? "h-11 font-mono text-xs" : "h-11"} {...field} value={field.value ?? ""} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
