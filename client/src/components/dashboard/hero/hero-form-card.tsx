"use client";

import { useFormContext } from "react-hook-form";
import type { HeroValues } from "@/components/dashboard/hero/hero-editor";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { Card } from "@/components/ui/card";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const INPUT = "h-11 bg-background px-3 text-base";
const SMALL_LABEL = "text-xs font-bold uppercase";
/** Where each card sits on the image, in order. */
const CARD_SLOTS = ["Top-left card", "Middle-right card", "Bottom-left card"] as const;

type TextName = "greeting" | "name" | "primaryCta.label" | "primaryCta.href" | "secondaryCta.label" | "secondaryCta.href";

export function HeroFormCard() {
  const form = useFormContext<HeroValues>();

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
        {text("greeting", "Greeting Badge")}
        {text("name", "Full Name")}
      </div>

      <FormField
        control={form.control}
        name="intro"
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
        {text("primaryCta.label", "Primary CTA Label", { small: true })}
        {text("primaryCta.href", "Primary CTA Link", { small: true, mono: true })}
        {text("secondaryCta.label", "Secondary CTA Label", { small: true })}
        {text("secondaryCta.href", "Secondary CTA Link", { small: true, mono: true })}
      </div>

      <fieldset className="flex flex-col gap-3 rounded-base border-2 border-border bg-background p-4">
        <legend className="px-1 text-sm font-bold">Cards on the Hero Image</legend>
        <p className="text-sm text-muted-foreground">Three small cards float over the image. Change the emoji and the text, or switch one off.</p>
        {CARD_SLOTS.map((slot, i) => (
          <div key={slot} className="grid grid-cols-[auto_1fr] items-start gap-3 sm:grid-cols-[auto_5rem_1fr]">
            <FormField
              control={form.control}
              name={`floatCards.${i}.visible`}
              render={({ field }) => (
                <FormItem className="gap-1 pt-6">
                  <FormControl>
                    <Switch className="data-checked:bg-accent-green" checked={!!field.value} onCheckedChange={field.onChange} aria-label={`Show the ${slot} card`} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`floatCards.${i}.icon`}
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel className={SMALL_LABEL}>Emoji</FormLabel>
                  <FormControl>
                    <Input className={`${INPUT} text-center text-xl`} maxLength={8} placeholder="🙂" aria-label={`Emoji of the ${slot} card`} {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`floatCards.${i}.text`}
              render={({ field }) => (
                <FormItem className="col-span-2 gap-1 sm:col-span-1">
                  <FormLabel className={SMALL_LABEL}>{slot}</FormLabel>
                  <FormControl>
                    <Input className={INPUT} maxLength={50} {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        ))}
      </fieldset>

      <FormField
        control={form.control}
        name="image"
        render={({ field }) => (
          <FormItem className="gap-1">
            <FormLabel className="text-sm font-bold">Hero Image</FormLabel>
            <ImageUploader folder="hero" hint="Public Hero Card" value={field.value} onChange={(v) => field.onChange(v)} />
            <FormMessage />
          </FormItem>
        )}
      />
    </Card>
  );
}
