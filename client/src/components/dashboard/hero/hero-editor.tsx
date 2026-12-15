"use client";

import { DashboardError } from "@/components/dashboard/dashboard-states";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { HeroFormCard } from "@/components/dashboard/hero/hero-form-card";
import { HeroPreview } from "@/components/dashboard/hero/hero-preview";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";
import { heroUpdateSchema, type HeroFormInput, type HeroUpdateInput } from "@/shared";

export type HeroValues = HeroFormInput;

/** Shown for a hero saved before the cards were editable; the first save stores them. */
const DEFAULT_FLOAT_CARDS = [
  { icon: "🟢", text: "Available for new projects", visible: true },
  { icon: "💼", text: "Experience since 2023", visible: true },
  { icon: "⏱️", text: "Replies within 24 hours", visible: true },
];

const HERO_KEY = ["admin", "hero"] as const;
const FORM_ID = "hero-form";

function toValues(hero: HeroFormInput): HeroValues {
  return {
    greeting: hero.greeting,
    name: hero.name,
    nameBn: hero.nameBn,
    roles: hero.roles,
    intro: hero.intro,
    primaryCta: { label: hero.primaryCta.label, href: hero.primaryCta.href },
    secondaryCta: { label: hero.secondaryCta.label, href: hero.secondaryCta.href },
    image: hero.image ?? null,
    floatCards: hero.floatCards ?? DEFAULT_FLOAT_CARDS,
  };
}

function Editor({ hero }: { hero: HeroFormInput }) {
  const queryClient = useQueryClient();
  const form = useForm<HeroValues, unknown, HeroUpdateInput>({ resolver: zodResolver(heroUpdateSchema), defaultValues: toValues(hero) });
  const { isDirty } = form.formState;

  // Dirty guard: warn before leaving the tab with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const save = useMutation({
    mutationFn: (values: HeroUpdateInput) => adminApi<HeroFormInput>("/hero", { method: "PUT", body: values }),
    onSuccess: (saved) => {
      queryClient.setQueryData(HERO_KEY, saved);
      form.reset(toValues(saved));
      toast.add({ type: "success", title: "Hero saved" });
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) toast.add({ type: "error", title: "Could not save Hero", description: err.message });
    },
  });

  const rootError = form.formState.errors.root?.server?.message;

  return (
    <Form {...form}>
      <DashboardPageHeader
        title="Hero Editor"
        description="Manage your public Hero section: greeting, name, intro, call-to-action buttons and image."
        actions={
          <Button type="submit" form={FORM_ID} className="h-11 px-6" disabled={!isDirty || save.isPending}>
            {save.isPending ? <Spinner aria-hidden="true" /> : <Save aria-hidden="true" />}
            Save Hero
          </Button>
        }
      />

      {rootError ? (
        <Alert variant="destructive">
          <AlertDescription className="text-white">{rootError}</AlertDescription>
        </Alert>
      ) : null}

      <form id={FORM_ID} noValidate onSubmit={form.handleSubmit((values) => save.mutate(values))} className="flex flex-col gap-6">
        <HeroFormCard />
        <HeroPreview />
      </form>
    </Form>
  );
}

export function HeroEditor() {
  const hero = useQuery({ queryKey: HERO_KEY, queryFn: () => adminApi<HeroFormInput>("/hero") });

  if (hero.isPending) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-[560px] w-full" />
        <Skeleton className="h-[320px] w-full" />
      </div>
    );
  }
  if (hero.error || !hero.data) {
    return (
      <DashboardError what="the Hero section" error={hero.error} />
    );
  }
  return <Editor hero={hero.data} />;
}
