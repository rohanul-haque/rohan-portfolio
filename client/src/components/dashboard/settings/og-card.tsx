"use client";

import { type SettingsFormInput } from "@rohan/shared";
import Image from "next/image";
import { useFormContext, useWatch } from "react-hook-form";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, FormItem, FormMessage } from "@/components/ui/form";

function hostOf(url: string | undefined): string {
  try {
    return url ? new URL(url).host : "";
  } catch {
    return "";
  }
}

export function OgCard() {
  const form = useFormContext<SettingsFormInput>();
  const ogImage = useWatch({ control: form.control, name: "seo.ogImage" });
  const title = useWatch({ control: form.control, name: "siteTitle" });
  const description = useWatch({ control: form.control, name: "seo.metaDescription" });
  const canonicalUrl = useWatch({ control: form.control, name: "canonicalUrl" });

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl font-heading">Open Graph Preview</h2>
        </CardTitle>
        <CardAction>
          <Badge variant="neutral">1200×630</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <FormField
          control={form.control}
          name="seo.ogImage"
          render={({ field }) => (
            <FormItem>
              <ImageUploader value={field.value} onChange={field.onChange} folder="settings" hint="Shown when sharing links on X, LinkedIn, or Discord" />
              <FormMessage />
            </FormItem>
          )}
        />

        <div aria-label="Link preview" className="overflow-hidden rounded-base border-2 border-border bg-secondary-background">
          {ogImage?.url ? (
            <Image src={ogImage.url} alt="" width={1200} height={630} sizes="(min-width: 1024px) 480px, 100vw" className="h-auto w-full border-b-2 border-border" />
          ) : (
            <div className="flex aspect-[1200/630] items-center justify-center border-b-2 border-border bg-background text-sm text-muted-foreground">
              No social image yet
            </div>
          )}
          <div className="grid gap-1 p-3">
            <span className="text-xs uppercase text-muted-foreground">{hostOf(canonicalUrl)}</span>
            <span className="font-heading">{title}</span>
            <span className="line-clamp-2 text-sm text-muted-foreground">{description}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
