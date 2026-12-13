"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useFormContext, useWatch } from "react-hook-form";
import type { EditorValues } from "@/components/dashboard/hero-about/hero-about-editor";
import { SETTINGS_QUERY_KEY, type SectionKey } from "@/components/dashboard/section-visibility-switch";
import { Card } from "@/components/ui/card";
import { adminApi } from "@/lib/admin-api";
import { cn } from "@/lib/utils";
import aboutFallback from "../../../../public/about.png";
import heroFallback from "../../../../public/hero.png";

const CHIP = "rounded-base border border-border px-1.5 py-0.5 text-xs font-bold text-main-foreground";

function StateChip({ label, visible }: { label: string; visible: boolean | undefined }) {
  if (visible === undefined) return null;
  return <span className={cn(CHIP, visible ? "bg-accent-green" : "bg-accent-pink")}>{`${label}: ${visible ? "Visible" : "Hidden"}`}</span>;
}

/** Compact mirror of the public Hero and About blocks, driven by the form values as you type. */
export function LivePreview() {
  const { control } = useFormContext<EditorValues>();
  const hero = useWatch({ control, name: "hero" });
  const about = useWatch({ control, name: "about" });
  const { data } = useQuery({ queryKey: SETTINGS_QUERY_KEY, queryFn: () => adminApi<{ sections: Record<SectionKey, boolean> }>("/settings") });
  const heroVisible = data?.sections.hero;
  const aboutVisible = data?.sections.about;

  return (
    <aside aria-label="Live mini-preview" className="lg:col-span-5 lg:sticky lg:top-6">
      <Card className="gap-4 bg-secondary-background p-6 [--card-spacing:--spacing(6)]">
        <div className="flex items-center justify-between gap-2 border-b-2 border-border pb-2">
          <span className="text-xs font-bold uppercase text-muted-foreground">Live Mini-Preview</span>
          <span className={cn(CHIP, "bg-main")}>Synced</span>
        </div>

        <div className={cn("flex flex-col gap-2 rounded-base border-2 border-border bg-background p-4 transition-opacity", heroVisible === false && "opacity-50")}>
          <div className="flex items-center justify-between gap-2">
            <span className={cn(CHIP, "w-fit bg-accent-yellow")}>{hero.greeting}</span>
            <StateChip label="Hero" visible={heroVisible} />
          </div>
          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
            <div className="flex flex-col gap-1.5 sm:col-span-8">
              <div className="font-heading text-[22px]/7 font-black">{hero.name}</div>
              <p className="text-sm text-muted-foreground">{hero.intro}</p>
            </div>
            <div className="sm:col-span-4">
              <div className="relative aspect-[3/4] overflow-hidden rounded-base border-2 border-border bg-main">
                <Image src={hero.image?.url ?? heroFallback} alt="" fill unoptimized={!!hero.image} sizes="160px" className="object-cover object-bottom" />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1 pt-1">
            <span className={cn(CHIP, "bg-main px-2.5 py-1")}>{hero.primaryCta.label}</span>
            <span className={cn(CHIP, "bg-secondary-background px-2.5 py-1 text-foreground")}>{hero.secondaryCta.label}</span>
          </div>
        </div>

        <div className={cn("flex flex-col gap-2 rounded-base border-2 border-border bg-background p-4 transition-opacity", aboutVisible === false && "opacity-50")}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase">About Me</span>
            <StateChip label="About" visible={aboutVisible} />
          </div>
          <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <div className="relative aspect-[4/3] overflow-hidden rounded-base border-2 border-border bg-main">
                <Image src={about.image?.url ?? aboutFallback} alt="" fill unoptimized={!!about.image} sizes="160px" className="object-cover object-[50%_26%]" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-8">
              {(about.paragraphs ?? []).map((text, i) => (
                <p key={i} className={cn("text-sm", i > 0 && "text-xs text-muted-foreground")}>
                  {text}
                </p>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1 pt-1">
            {about.cv?.url ? <span className={cn(CHIP, "bg-main px-2.5 py-1")}>Download CV</span> : null}
            <span className={cn(CHIP, "bg-secondary-background px-2.5 py-1 text-foreground")}>See Work →</span>
          </div>
        </div>
      </Card>
    </aside>
  );
}
