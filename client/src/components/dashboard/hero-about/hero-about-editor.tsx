"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { aboutUpdateSchema, heroUpdateSchema, type AboutFormInput, type HeroFormInput } from "@rohan/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { AboutFormCard } from "@/components/dashboard/hero-about/about-form-card";
import { HeroFormCard } from "@/components/dashboard/hero-about/hero-form-card";
import { LivePreview } from "@/components/dashboard/hero-about/live-preview";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";

const editorSchema = z.object({ hero: heroUpdateSchema, about: aboutUpdateSchema });
export type EditorValues = { hero: HeroFormInput; about: AboutFormInput };
type EditorOutput = z.output<typeof editorSchema>;

const HERO_KEY = ["admin", "hero"] as const;
const ABOUT_KEY = ["admin", "about"] as const;
const FORM_ID = "hero-about-form";

/** The admin GET returns the whole document; these are the editable fields. */
type AdminHero = HeroFormInput;
type AdminAbout = AboutFormInput;

function toValues(hero: AdminHero, about: AdminAbout): EditorValues {
  return {
    hero: {
      greeting: hero.greeting,
      name: hero.name,
      nameBn: hero.nameBn,
      roles: hero.roles,
      intro: hero.intro,
      primaryCta: { label: hero.primaryCta.label, href: hero.primaryCta.href },
      secondaryCta: { label: hero.secondaryCta.label, href: hero.secondaryCta.href },
      image: hero.image ?? null,
      techMarquee: hero.techMarquee,
    },
    about: {
      heading: about.heading,
      paragraphs: about.paragraphs,
      image: about.image ?? null,
      cv: about.cv ?? null,
      seeWorkHref: about.seeWorkHref,
    },
  };
}

/** Server field errors come back per request ("intro"); the combined form names them "hero.intro". */
function prefixed(err: unknown, prefix: "hero" | "about"): unknown {
  if (!(err instanceof AdminApiError)) return err;
  const details = err.details as { formErrors?: string[]; fieldErrors?: Record<string, string[]> } | undefined;
  if (!details?.fieldErrors) return err;
  const fieldErrors = Object.fromEntries(Object.entries(details.fieldErrors).map(([k, v]) => [`${prefix}.${k}`, v]));
  return new AdminApiError(err.status, err.code, err.message, { ...details, fieldErrors });
}

function Editor({ hero, about }: { hero: AdminHero; about: AdminAbout }) {
  const queryClient = useQueryClient();
  const form = useForm<EditorValues, unknown, EditorOutput>({
    resolver: zodResolver(editorSchema),
    defaultValues: toValues(hero, about),
  });
  const { isDirty } = form.formState;

  // Dirty guard: warn before leaving the tab with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const save = useMutation({
    mutationFn: async (values: EditorOutput) => {
      const [savedHero, savedAbout] = await Promise.allSettled([
        adminApi<AdminHero>("/hero", { method: "PUT", body: values.hero }),
        adminApi<AdminAbout>("/about", { method: "PUT", body: values.about }),
      ]);
      return { savedHero, savedAbout };
    },
    onSuccess: ({ savedHero, savedAbout }) => {
      const heroOk = savedHero.status === "fulfilled";
      const aboutOk = savedAbout.status === "fulfilled";
      const current = form.getValues();
      const next = toValues(heroOk ? savedHero.value : (current.hero as AdminHero), aboutOk ? savedAbout.value : (current.about as AdminAbout));
      if (heroOk) queryClient.setQueryData(HERO_KEY, savedHero.value);
      if (aboutOk) queryClient.setQueryData(ABOUT_KEY, savedAbout.value);

      if (heroOk && aboutOk) {
        form.reset(next);
        toast.add({ type: "success", title: "Hero & About saved" });
        return;
      }
      // Keep the unsaved half dirty so it can be fixed and saved again.
      form.reset(heroOk ? { ...next, about: current.about } : { ...next, hero: current.hero }, { keepDirtyValues: true });
      if (!heroOk) applyServerErrors(form, prefixed(savedHero.reason, "hero"));
      if (!aboutOk) applyServerErrors(form, prefixed(savedAbout.reason, "about"));
      const failed = !heroOk ? savedHero.reason : (savedAbout as PromiseRejectedResult).reason;
      toast.add({ type: "error", title: `Could not save ${!heroOk ? "Hero" : "About"}`, description: failed instanceof Error ? failed.message : undefined });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not save", description: err.message }),
  });

  const rootError = form.formState.errors.root?.server?.message;

  return (
    <Form {...form}>
      <DashboardPageHeader
        title="Hero & About Editor"
        description="Manage your public Hero & About sections, visibility toggles, CTAs, and portrait media."
        actions={
          <Button type="submit" form={FORM_ID} className="h-11 px-6" disabled={!isDirty || save.isPending}>
            {save.isPending ? <Spinner aria-hidden="true" /> : <Save aria-hidden="true" />}
            Save Hero &amp; About
          </Button>
        }
      />

      {rootError ? (
        <Alert variant="destructive">
          <AlertDescription className="text-white">{rootError}</AlertDescription>
        </Alert>
      ) : null}

      <form id={FORM_ID} noValidate onSubmit={form.handleSubmit((values) => save.mutate(values))} className="grid items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <HeroFormCard />
          <AboutFormCard />
        </div>
        <LivePreview />
      </form>
    </Form>
  );
}

export function HeroAboutEditor() {
  const hero = useQuery({ queryKey: HERO_KEY, queryFn: () => adminApi<AdminHero>("/hero") });
  const about = useQuery({ queryKey: ABOUT_KEY, queryFn: () => adminApi<AdminAbout>("/about") });

  if (hero.isPending || about.isPending) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-[560px] w-full lg:col-span-7" />
          <Skeleton className="h-[560px] w-full lg:col-span-5" />
        </div>
      </div>
    );
  }
  const error = hero.error ?? about.error;
  if (error || !hero.data || !about.data) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="text-white">{error instanceof AdminApiError ? error.message : "Could not load Hero & About."}</AlertDescription>
      </Alert>
    );
  }
  return <Editor hero={hero.data} about={about.data} />;
}
