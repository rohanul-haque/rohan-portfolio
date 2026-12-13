"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BUDGET_LABELS, MESSAGE_BUDGETS, MESSAGE_SUBJECTS, contactSchema, type ContactFormInput, type ContactInput } from "@rohan/shared";
import { CircleAlert, Send } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { publicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";

const MESSAGE_MAX = 1000;
// Form values use the short Stitch labels; budgets use the shared labels.
const SUBJECT_OPTIONS: Record<(typeof MESSAGE_SUBJECTS)[number], string> = {
  project: "Project",
  job: "Job",
  collaboration: "Collaboration",
  other: "Other",
};

/** Invalid fields get a pink border + tint, and the message a pink chip (Stitch contact screen). */
const INVALID = "aria-invalid:border-accent-pink aria-invalid:bg-accent-pink/20";
const ERROR_CHIP = "w-fit rounded-base bg-accent-pink px-2 py-0.5 text-xs font-bold text-main-foreground";

type SubmitResult = { ok: true } | { ok: false; rateLimited: boolean; message: string; fieldErrors?: Record<string, string[] | undefined> };

async function sendMessage(values: ContactInput): Promise<SubmitResult> {
  try {
    const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/public/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.ok) return { ok: true };
    const json = (await res.json().catch(() => null)) as { error?: { message?: string; details?: { fieldErrors?: Record<string, string[] | undefined> } } } | null;
    return { ok: false, rateLimited: res.status === 429, message: json?.error?.message ?? "Something went wrong.", fieldErrors: json?.error?.details?.fieldErrors };
  } catch {
    return { ok: false, rateLimited: false, message: "Could not reach the server. Check your connection and try again." };
  }
}

/** Contact form: validated with the shared schema, honeypot, live counter, loading state, success toast and error alert. */
export function ContactForm({ showBudget = false, showCounter = true }: { showBudget?: boolean; showCounter?: boolean }) {
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<ContactFormInput, unknown, ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "project", budget: undefined, message: "", website: "" },
  });
  const length = useWatch({ control: form.control, name: "message" })?.length ?? 0;
  const { isSubmitting } = form.formState;

  const onSubmit = async (values: ContactInput) => {
    setFormError(null);
    const result = await sendMessage({ ...values, budget: showBudget ? values.budget : undefined, pageUrl: window.location.href });
    if (result.ok) {
      toast.add({ type: "success", title: "Message sent!", description: "I'll reply within 24h." });
      form.reset();
      return;
    }
    if (result.rateLimited) return setFormError("Too many messages, try again later");
    const mapped = Object.entries(result.fieldErrors ?? {}).filter(([, m]) => m?.[0]);
    if (mapped.length > 0) {
      for (const [name, m] of mapped) form.setError(name as keyof ContactFormInput, { type: "server", message: m![0] });
      return;
    }
    setFormError(result.message);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        {formError ? (
          <Alert className="bg-accent-pink text-main-foreground">
            <CircleAlert aria-hidden="true" />
            <AlertDescription className="text-main-foreground">{formError}</AlertDescription>
          </Alert>
        ) : null}

        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className="text-sm leading-5">Name</FormLabel>
                <FormControl>
                  <Input autoComplete="name" placeholder="Your name" className={cn("h-11 bg-background px-4 text-base", INVALID)} {...field} />
                </FormControl>
                <FormMessage className={ERROR_CHIP} />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className="text-sm leading-5">Email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" placeholder="you@company.com" className={cn("h-11 bg-background px-4 text-base", INVALID)} {...field} />
                </FormControl>
                <FormMessage className={ERROR_CHIP} />
              </FormItem>
            )}
          />
        </div>

        <div className={cn("grid grid-cols-1 items-start gap-4", showBudget && "sm:grid-cols-2")}>
          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className="text-sm leading-5">Subject</FormLabel>
                <FormControl>
                  <NativeSelect className="w-full [&_select]:h-11 [&_select]:bg-background [&_select]:px-4 [&_select]:text-base" {...field}>
                    {MESSAGE_SUBJECTS.map((s) => (
                      <NativeSelectOption key={s} value={s}>
                        {SUBJECT_OPTIONS[s]}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </FormControl>
                <FormMessage className={ERROR_CHIP} />
              </FormItem>
            )}
          />
          {showBudget ? (
            <FormField
              control={form.control}
              name="budget"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className="text-sm leading-5">Budget (Optional)</FormLabel>
                  <FormControl>
                    <NativeSelect className="w-full [&_select]:h-11 [&_select]:bg-background [&_select]:px-4 [&_select]:text-base" {...field} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value || undefined)}>
                      <NativeSelectOption value="">Not sure yet</NativeSelectOption>
                      {MESSAGE_BUDGETS.map((b) => (
                        <NativeSelectOption key={b} value={b}>
                          {BUDGET_LABELS[b]}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </FormControl>
                  <FormMessage className={ERROR_CHIP} />
                </FormItem>
              )}
            />
          ) : null}
        </div>

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem className="gap-1">
              <div className="flex items-baseline justify-between gap-2">
                <FormLabel className="text-sm leading-5">Message</FormLabel>
                {showCounter ? (
                  <span aria-live="off" className={cn("font-mono text-xs text-muted-foreground", length > MESSAGE_MAX && "font-bold text-foreground")}>
                    {length} / {MESSAGE_MAX}
                  </span>
                ) : null}
              </div>
              <FormControl>
                <Textarea rows={4} placeholder="Tell me about your project or role..." className={cn("bg-background p-4 text-base", INVALID)} {...field} />
              </FormControl>
              <FormMessage className={ERROR_CHIP} />
            </FormItem>
          )}
        />

        {/* Honeypot: invisible to people and screen readers, bots tend to fill it. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input type="text" tabIndex={-1} autoComplete="off" {...form.register("website")} />
          </label>
        </div>

        <Button type="submit" size="lg" className="w-fit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Spinner aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              <Send aria-hidden="true" />
              Send Message
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
