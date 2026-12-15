"use client";

import { DashboardError } from "@/components/dashboard/dashboard-states";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { AboutFormCard } from "@/components/dashboard/about/about-form-card";
import { AboutPreview } from "@/components/dashboard/about/about-preview";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";
import { aboutUpdateSchema, type AboutFormInput, type AboutUpdateInput } from "@/shared";

export type AboutValues = AboutFormInput;

const ABOUT_KEY = ["admin", "about"] as const;
const FORM_ID = "about-form";

function toValues(about: AboutFormInput): AboutValues {
  return {
    heading: about.heading,
    paragraphs: about.paragraphs,
    image: about.image ?? null,
    cv: about.cv ?? null,
    seeWorkHref: about.seeWorkHref,
  };
}

function Editor({ about }: { about: AboutFormInput }) {
  const queryClient = useQueryClient();
  const form = useForm<AboutValues, unknown, AboutUpdateInput>({ resolver: zodResolver(aboutUpdateSchema), defaultValues: toValues(about) });
  const { isDirty } = form.formState;

  // Dirty guard: warn before leaving the tab with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const save = useMutation({
    mutationFn: (values: AboutUpdateInput) => adminApi<AboutFormInput>("/about", { method: "PUT", body: values }),
    onSuccess: (saved) => {
      queryClient.setQueryData(ABOUT_KEY, saved);
      form.reset(toValues(saved));
      toast.add({ type: "success", title: "About saved" });
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) toast.add({ type: "error", title: "Could not save About", description: err.message });
    },
  });

  const rootError = form.formState.errors.root?.server?.message;

  return (
    <Form {...form}>
      <DashboardPageHeader
        title="About Editor"
        description="Manage your public About section: paragraphs, image, resume (PDF or link) and the See Work button link."
        actions={
          <Button type="submit" form={FORM_ID} className="h-11 px-6" disabled={!isDirty || save.isPending}>
            {save.isPending ? <Spinner aria-hidden="true" /> : <Save aria-hidden="true" />}
            Save About
          </Button>
        }
      />

      {rootError ? (
        <Alert variant="destructive">
          <AlertDescription className="text-white">{rootError}</AlertDescription>
        </Alert>
      ) : null}

      <form id={FORM_ID} noValidate onSubmit={form.handleSubmit((values) => save.mutate(values))} className="flex flex-col gap-6">
        <AboutFormCard />
        <AboutPreview />
      </form>
    </Form>
  );
}

export function AboutEditor() {
  const about = useQuery({ queryKey: ABOUT_KEY, queryFn: () => adminApi<AboutFormInput>("/about") });

  if (about.isPending) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-[720px] w-full" />
        <Skeleton className="h-[320px] w-full" />
      </div>
    );
  }
  if (about.error || !about.data) {
    return (
      <DashboardError what="the About section" error={about.error} />
    );
  }
  return <Editor about={about.data} />;
}
