import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { TimelineEntry } from "@/types/api";

/** One experience / education entry. "Key highlights" is a collapsed accordion, shown only when there are highlights. */
export function TimelineCard({ entry, current = false }: { entry: TimelineEntry; current?: boolean }) {
  return (
    <Card className="gap-3 bg-secondary-background p-5 [--card-spacing:--spacing(5)] md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge className={cn("text-main-foreground", current ? "bg-accent-yellow" : "bg-main")}>{entry.period}</Badge>
        {entry.locationLabel && <span className="text-sm text-muted-foreground">{entry.locationLabel}</span>}
      </div>

      <h4 className="font-heading text-xl">
        {entry.title} — {entry.organization}
      </h4>
      {entry.summary && <p className="text-muted-foreground">{entry.summary}</p>}

      {entry.highlights.length > 0 && (
        <Accordion>
          <AccordionItem value="highlights" className="shadow-none">
            <AccordionTrigger>Key highlights</AccordionTrigger>
            <AccordionContent>
              <ul className="list-disc space-y-1 pl-5 text-base">
                {entry.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </Card>
  );
}
