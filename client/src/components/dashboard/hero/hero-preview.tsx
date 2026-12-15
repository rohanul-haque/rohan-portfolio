"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useFormContext, useWatch } from "react-hook-form";
import type { HeroValues } from "@/components/dashboard/hero/hero-editor";
import { SETTINGS_QUERY_KEY, type SectionKey } from "@/components/dashboard/section-visibility-switch";
import { Card } from "@/components/ui/card";
import { adminApi } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

const CHIP = "rounded-base border border-border px-1.5 py-0.5 text-xs font-bold text-main-foreground";

/** Compact mirror of the public Hero block, driven by the form values as you type. */
export function HeroPreview() {
  const { control } = useFormContext<HeroValues>();
  const hero = useWatch({ control });
  const { data } = useQuery({ queryKey: SETTINGS_QUERY_KEY, queryFn: () => adminApi<{ sections: Record<SectionKey, boolean> }>("/settings") });
  const visible = data?.sections.hero;

  return (
    <aside aria-label="Live mini-preview">
      <Card className="gap-4 bg-secondary-background p-6 [--card-spacing:--spacing(6)]">
        <div className="flex items-center justify-between gap-2 border-b-2 border-border pb-2">
          <span className="text-xs font-bold uppercase text-muted-foreground">Live Mini-Preview</span>
          <span className={cn(CHIP, "bg-main")}>Synced</span>
        </div>

        <div className={cn("flex flex-col gap-2 rounded-base border-2 border-border bg-background p-4 transition-opacity", visible === false && "opacity-50")}>
          <div className="flex items-center justify-between gap-2">
            <span className={cn(CHIP, "w-fit bg-accent-yellow")}>{hero.greeting}</span>
            {visible === undefined ? null : <span className={cn(CHIP, visible ? "bg-accent-green" : "bg-accent-pink")}>{`Hero: ${visible ? "Visible" : "Hidden"}`}</span>}
          </div>
          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
            <div className="flex flex-col gap-1.5 sm:col-span-8">
              <div className="font-heading text-[22px]/7 font-black">{hero.name}</div>
              <p className="text-sm text-muted-foreground">{hero.intro}</p>
            </div>
            <div className="sm:col-span-4 sm:justify-self-end">
              {/* No image yet → an empty card, not a placeholder picture. */}
              <div className="relative aspect-[3/4] w-36 sm:w-[180px] overflow-hidden rounded-base border-2 border-border bg-secondary-background">
                {hero.image?.url ? <Image src={hero.image.url} alt="" fill unoptimized sizes="160px" className="object-cover object-bottom" /> : null}
              </div>
            </div>
          </div>
          {hero.floatCards?.some((c) => c?.visible && c.text) ? (
            <div className="flex flex-wrap items-center gap-1">
              {hero.floatCards.map((c, i) =>
                c?.visible && c.text ? (
                  <span key={i} className={cn(CHIP, "bg-secondary-background text-foreground")}>
                    {c.icon ? `${c.icon} ` : ""}
                    {c.text}
                  </span>
                ) : null,
              )}
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-1 pt-1">
            <span className={cn(CHIP, "bg-main px-2.5 py-1")}>{hero.primaryCta?.label}</span>
            <span className={cn(CHIP, "bg-secondary-background px-2.5 py-1 text-foreground")}>{hero.secondaryCta?.label}</span>
          </div>
        </div>
      </Card>
    </aside>
  );
}
