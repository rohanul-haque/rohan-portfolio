import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import type { TimelineEntry } from "@/types/api";

/** One experience / education entry on the timeline. "Key highlights" is a collapsed row, shown only when there are highlights. */
export function TimelineCard({ entry, current = false }: { entry: TimelineEntry; current?: boolean }) {
  return (
    <Card className="relative gap-2 bg-secondary-background p-4 [--card-spacing:--spacing(4)] md:p-6 md:[--card-spacing:--spacing(6)]">
      <span aria-hidden="true" className="absolute top-6 -left-[28px] md:-left-[36px] size-4 rounded-full border-[3px] border-border bg-main" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge className={cn("text-main-foreground", current ? "bg-accent-yellow" : "bg-main")}>{entry.period}</Badge>
        {entry.locationLabel && <span className="text-xs font-bold text-muted-foreground">{entry.locationLabel}</span>}
      </div>

      <h4 className="font-heading text-lg md:text-[22px]/7">
        {entry.title} — {entry.organization}
      </h4>
      {entry.summary && <p className="text-muted-foreground">{entry.summary}</p>}

      {entry.highlights.length > 0 && (
        <Collapsible className="group/hl mt-1 border-t-2 border-border pt-2">
          <CollapsibleTrigger className="box-content -my-2 flex h-7 w-full cursor-pointer items-center justify-between py-2 rounded-base text-left text-sm font-bold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden">
            Key highlights
            <ChevronDown aria-hidden="true" className="size-5 transition-transform group-data-[open]/hl:rotate-180" />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="mt-2 list-disc space-y-1 pl-6">
              {entry.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      )}
    </Card>
  );
}
