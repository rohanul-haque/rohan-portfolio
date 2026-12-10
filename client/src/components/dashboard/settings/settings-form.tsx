"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { settingsUpdateSchema, type SettingsFormInput, type SettingsUpdateInput } from "@rohan/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RotateCcw, Save } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { SETTINGS_QUERY_KEY } from "@/components/dashboard/section-visibility-switch";
import { FooterCard } from "@/components/dashboard/settings/footer-card";
import { IdentitySeoCard } from "@/components/dashboard/settings/identity-seo-card";
import { OgCard } from "@/components/dashboard/settings/og-card";
import { SocialsCard } from "@/components/dashboard/settings/socials-card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";

type MediaValue = SettingsFormInput["brandLogo"];

/** The admin GET returns the full document; only these fields are editable on this page. */
export type AdminSettings = {
  siteTitle: string;
  brandLabel: string;
  brandLogo?: MediaValue;
  siteName: string;
  siteNameBn?: string;
  canonicalUrl: string;
  seo: {
    metaDescription: string;
    keywords?: string[];
    alternateNames?: string[];
    ogImage?: MediaValue;
    googleVerification?: string;
    bingVerification?: string;
  };
  footer: { bio?: string; copyright?: string };
  availableForWork: boolean;
  socials?: Partial<Record<"facebook" | "instagram" | "linkedin" | "github" | "youtube" | "x", string>>;
};

const FORM_ID = "site-settings-form";

function toFormValues(s: AdminSettings): SettingsFormInput {
  return {
    siteTitle: s.siteTitle,
    brandLabel: s.brandLabel,
    brandLogo: s.brandLogo ?? null,
    siteName: s.siteName,
    siteNameBn: s.siteNameBn ?? "",
    canonicalUrl: s.canonicalUrl,
    seo: {
      metaDescription: s.seo.metaDescription,
      keywords: s.seo.keywords ?? [],
      alternateNames: s.seo.alternateNames ?? [],
      ogImage: s.seo.ogImage ?? null,
      googleVerification: s.seo.googleVerification ?? "",
      bingVerification: s.seo.bingVerification ?? "",
    },
    footer: { bio: s.footer.bio ?? "", copyright: s.footer.copyright ?? "" },
    availableForWork: s.availableForWork,
    socials: {
      facebook: s.socials?.facebook ?? "",
      instagram: s.socials?.instagram ?? "",
      linkedin: s.socials?.linkedin ?? "",
      github: s.socials?.github ?? "",
      youtube: s.socials?.youtube ?? "",
      x: s.socials?.x ?? "",
    },
  };
}

function SettingsEditor({ settings }: { settings: AdminSettings }) {
  const queryClient = useQueryClient();
  const [resetOpen, setResetOpen] = useState(false);

  const form = useForm<SettingsFormInput, unknown, SettingsUpdateInput>({
    resolver: zodResolver(settingsUpdateSchema),
    defaultValues: toFormValues(settings),
  });

  const apply = (saved: AdminSettings) => {
    queryClient.setQueryData(SETTINGS_QUERY_KEY, (old: object | undefined) => ({ ...old, ...saved }));
    form.reset(toFormValues(saved));
  };

  const save = useMutation({
    mutationFn: (values: SettingsUpdateInput) => adminApi<AdminSettings>("/settings", { method: "PUT", body: values }),
    onSuccess: (saved) => {
      apply(saved);
      toast.add({ type: "success", title: "Settings saved" });
    },
    onError: (err) => {
      applyServerErrors(form, err);
      toast.add({ type: "error", title: "Could not save settings", description: err.message });
    },
  });

  const reset = useMutation({
    mutationFn: () => adminApi<AdminSettings>("/settings/reset", { method: "POST" }),
    onSuccess: (saved) => {
      apply(saved);
      toast.add({ type: "success", title: "Settings reset to defaults" });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not reset settings", description: err.message }),
  });

  const rootError = form.formState.errors.root?.server?.message;

  return (
    <Form {...form}>
      <DashboardPageHeader
        title="Site Settings & Footer"
        description="Configure global site metadata, Open Graph preview, social links, availability badge, and footer content."
        badge={{ label: "Live Config", color: "yellow" }}
        actions={
          <>
            <Button type="button" variant="neutral" disabled={reset.isPending || save.isPending} onClick={() => setResetOpen(true)}>
              <RotateCcw aria-hidden="true" />
              Reset Defaults
            </Button>
            <Button type="submit" form={FORM_ID} disabled={!form.formState.isDirty || save.isPending}>
              {save.isPending ? <Spinner aria-hidden="true" /> : <Save aria-hidden="true" />}
              Save Settings
            </Button>
          </>
        }
      />

      {rootError ? (
        <Alert variant="destructive">
          <AlertDescription className="text-white">{rootError}</AlertDescription>
        </Alert>
      ) : null}

      <form id={FORM_ID} noValidate onSubmit={form.handleSubmit((values) => save.mutate(values))} className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <IdentitySeoCard />
          <FooterCard />
        </div>
        <div className="flex flex-col gap-6">
          <SocialsCard />
          <OgCard />
        </div>
      </form>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset all settings to defaults?</AlertDialogTitle>
            <AlertDialogDescription>
              This restores identity, SEO, footer, social links, section visibility and contact info to the defaults. Uploaded images are removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => reset.mutate()}>Reset Defaults</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Form>
  );
}

export function SettingsForm() {
  const { data, error, isPending } = useQuery({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: () => adminApi<AdminSettings>("/settings"),
  });

  if (isPending) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }
  if (error || !data) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="text-white">
          {error instanceof AdminApiError ? error.message : "Could not load settings."}
        </AlertDescription>
      </Alert>
    );
  }
  return <SettingsEditor settings={data} />;
}
