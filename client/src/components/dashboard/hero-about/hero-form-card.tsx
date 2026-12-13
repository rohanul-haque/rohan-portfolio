"use client";

import { useFormContext } from "react-hook-form";
import type { EditorValues } from "@/components/dashboard/hero-about/hero-about-editor";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { Card } from "@/components/ui/card";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const INPUT = "h-11 bg-background px-3 text-base";
const SMALL_LABEL = "text-xs font-bold uppercase";

type TextName = "hero.greeting" | "hero.name" | "hero.primaryCta.label" | "hero.primaryCta.href" | "hero.secondaryCta.label" | "hero.secondaryCta.href";

export function HeroFormCard() {
  const form = useFormContext<EditorValues>();

  const text = (name: TextName, label: string, opts: { small?: boolean; mono?: boolean } = {}) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="gap-1">
          <FormLabel className={opts.small ? SMALL_LABEL : "text-sm font-bold"}>{label}</FormLabel>
          <FormControl>
            <Input className={opts.mono ? `${INPUT} font-mono text-sm` : INPUT} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Card aria-label="Hero section controls" className="gap-4 bg-secondary-background p-6 [--card-spacing:--spacing(6)]">
      <SectionVisibilitySwitch sectionKey="hero" title="Hero Section" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {text("hero.greeting", "Greeting Badge")}
        {text("hero.name", "Full Name")}
      </div>

      <FormField
        control={form.control}
        name="hero.intro"
        render={({ field }) => (
          <FormItem className="gap-1">
            <FormLabel className="text-sm font-bold">Hero Intro</FormLabel>
            <FormControl>
              <Textarea rows={3} className="bg-background p-3 text-base" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {text("hero.primaryCta.label", "Primary CTA Label", { small: true })}
        {text("hero.primaryCta.href", "Primary CTA Link", { small: true, mono: true })}
        {text("hero.secondaryCta.label", "Secondary CTA Label", { small: true })}
        {text("hero.secondaryCta.href", "Secondary CTA Link", { small: true, mono: true })}
      </div>

      <FormField
        control={form.control}
        name="hero.image"
        render={({ field }) => (
          <FormItem className="gap-1">
            <FormLabel className="text-sm font-bold">Hero Portrait</FormLabel>
            <ImageUploader compact folder="hero" hint="Public Hero Card" value={field.value} onChange={(v) => field.onChange(v)} />
            <FormMessage />
          </FormItem>
        )}
      />
    </Card>
  );
}
