"use client";

import { Plus, X } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { FileUploader } from "@/components/dashboard/file-uploader";
import type { EditorValues } from "@/components/dashboard/hero-about/hero-about-editor";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const MAX_PARAGRAPHS = 4;

export function AboutFormCard() {
  const form = useFormContext<EditorValues>();
  const paragraphs = useWatch({ control: form.control, name: "about.paragraphs" }) ?? [];
  const cv = useWatch({ control: form.control, name: "about.cv" });

  const setParagraphs = (next: string[]) => form.setValue("about.paragraphs", next, { shouldDirty: true, shouldValidate: form.formState.isSubmitted });

  return (
    <Card aria-label="About section controls" className="gap-4 bg-secondary-background p-6 [--card-spacing:--spacing(6)]">
      <SectionVisibilitySwitch sectionKey="about" title="About Section" />

      {paragraphs.map((_, i) => (
        <FormField
          key={i}
          control={form.control}
          name={`about.paragraphs.${i}`}
          render={({ field }) => (
            <FormItem className="gap-1">
              <div className="flex items-center justify-between gap-2">
                <FormLabel className="text-sm font-bold">Paragraph {i + 1}</FormLabel>
                {paragraphs.length > 1 ? (
                  <Button type="button" variant="neutral" size="icon-sm" aria-label={`Remove paragraph ${i + 1}`} onClick={() => setParagraphs(paragraphs.filter((_, j) => j !== i))}>
                    <X aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
              <FormControl>
                <Textarea rows={3} className="bg-background p-3 text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ))}
      {paragraphs.length < MAX_PARAGRAPHS ? (
        <Button type="button" variant="neutral" className="h-11 w-fit" onClick={() => setParagraphs([...paragraphs, ""])}>
          <Plus aria-hidden="true" />
          Add paragraph
        </Button>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="about.cv"
          render={({ field }) => (
            <FormItem className="gap-1">
              <FormLabel className="text-xs font-bold uppercase">CV File / URL (&quot;Download CV&quot;)</FormLabel>
              <FileUploader
                value={cv?.url ?? ""}
                placeholder="https://… or upload a PDF"
                onChange={(url) => field.onChange(url ? { url, publicId: cv?.url === url ? cv.publicId : undefined, fileName: cv?.url === url ? cv.fileName : undefined } : null)}
                onUpload={(media, fileName) => field.onChange({ url: media.url, publicId: media.publicId, fileName })}
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="about.seeWorkHref"
          render={({ field }) => (
            <FormItem className="gap-1">
              <FormLabel className="text-xs font-bold uppercase">&quot;See Work&quot; Button Link</FormLabel>
              <FormControl>
                <Input className="h-11 bg-background px-3 font-mono text-sm" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="about.image"
        render={({ field }) => (
          <FormItem className="gap-1">
            <FormLabel className="text-sm font-bold">About Portrait</FormLabel>
            <ImageUploader compact folder="about" hint="Public About Card" value={field.value} onChange={(v) => field.onChange(v)} />
            <FormMessage />
          </FormItem>
        )}
      />
    </Card>
  );
}
