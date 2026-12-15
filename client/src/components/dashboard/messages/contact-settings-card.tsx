"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { contactSettingsUpdateSchema, type ContactSettingsUpdateInput } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { SETTINGS_QUERY_KEY } from "@/components/dashboard/section-visibility-switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";

export const CONTACT_FORM_ID = "contact-settings-form";

type SettingsWithContact = { contact?: Partial<ContactSettingsUpdateInput> };

const EMPTY: ContactSettingsUpdateInput = { email: "", phone: "", location: "", timezoneLabel: "", responseSla: "", availabilityLabel: "", bookingUrl: "", mapUrl: "" };

/** "Contact section": what sits next to the contact form on the site (the map and its location label). */
export function ContactSettingsCard({ onSavingChange }: { onSavingChange?: (saving: boolean) => void }) {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery({ queryKey: SETTINGS_QUERY_KEY, queryFn: () => adminApi<SettingsWithContact>("/settings") });
  const form = useForm<ContactSettingsUpdateInput>({ resolver: zodResolver(contactSettingsUpdateSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (data?.contact && !form.formState.isDirty) form.reset({ ...EMPTY, ...data.contact });
  }, [data, form]);

  const save = useMutation({
    // Only the fields shown here are sent; the footer's email and phone are edited under Site Settings & Footer.
    mutationFn: (values: ContactSettingsUpdateInput) =>
      adminApi<ContactSettingsUpdateInput>("/settings/contact", {
        method: "PUT",
        body: { location: values.location, mapUrl: values.mapUrl, timezoneLabel: values.timezoneLabel, responseSla: values.responseSla, availabilityLabel: values.availabilityLabel, bookingUrl: values.bookingUrl },
      }),
    onSuccess: (contact) => {
      form.reset({ ...EMPTY, ...contact });
      void queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
      toast.add({ type: "success", title: "Contact section saved" });
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) toast.add({ type: "error", title: "Could not save the contact section", description: err.message });
    },
  });
  useEffect(() => onSavingChange?.(save.isPending), [save.isPending, onSavingChange]);

  const rootError = form.formState.errors.root?.server?.message;

  return (
    <section aria-label="Contact section settings" className="flex flex-col gap-4 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border pb-3">
        <div>
          <h2 className="font-heading text-xl/7">Contact Section</h2>
          <p className="text-sm text-muted-foreground">The map beside the contact form on your Home page. Email, phone and social links are under Site Settings &amp; Footer.</p>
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
              <Field name="location" label="Location" hint="Shown under the map, e.g. Dhaka, Bangladesh." form={form} />
              <div className="md:col-span-2">
                <Field name="mapUrl" label="Google Maps link (map)" mono hint="Open Google Maps, find the place, copy the address from the browser bar (it contains @latitude,longitude). Short maps.app.goo.gl links cannot be embedded." form={form} />
              </div>
            </div>
            <Collapsible className="rounded-base border-2 border-border bg-background p-3">
              <CollapsibleTrigger className="flex w-full items-center justify-between text-left text-xs font-bold uppercase">
                Contact page extras
                <ChevronDown aria-hidden="true" className="size-4" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="mt-3 grid gap-4 md:grid-cols-3">
                  <Field name="responseSla" label="Response SLA" form={form} />
                  <Field name="availabilityLabel" label="Availability Status Pill" form={form} />
                  <Field name="bookingUrl" label="Booking / Calendly URL" mono form={form} />
                </div>
              </CollapsibleContent>
            </Collapsible>
          </form>
        </Form>
      )}
    </section>
  );
}

type FieldName = "location" | "mapUrl" | "responseSla" | "availabilityLabel" | "bookingUrl";

function Field({ name, label, mono, hint, form }: { name: FieldName; label: string; mono?: boolean; hint?: string; form: ReturnType<typeof useForm<ContactSettingsUpdateInput>> }) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-xs uppercase">{label}</FormLabel>
          <FormControl>
            <Input className={mono ? "h-11 font-mono text-xs" : "h-11"} {...field} value={field.value ?? ""} />
          </FormControl>
          {hint ? <FormDescription>{hint}</FormDescription> : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
