import { SectionComingSoon, SectionEmpty } from "@/components/site/section-notice";
import { cn } from "@/lib/utils";
import { TimelineCard } from "@/components/sections/timeline-card";
import { StickerBadge } from "@/components/site/sticker-badge";
import type { Timeline } from "@/types/api";

const COLUMNS = [
  { key: "experience", title: "Experience" },
  { key: "education", title: "Education" },
] as const;

/** Experience then Education, each a vertical timeline. `null` (switched off) renders nothing; an empty column shows "No experience found" / "No education found". */
export function Journey({ timeline, className }: { timeline: Timeline | null; className?: string }) {
  if (!timeline) return <SectionComingSoon id="journey" title="Experience &amp; Education" />;

  return (
    <section id="journey" aria-labelledby="journey-title" className={cn("py-16 md:py-24", className)}>
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <StickerBadge color="pink" rotate={-1}>
            Journey ✱
          </StickerBadge>
          <h2 id="journey-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            Experience &amp; Education
          </h2>
        </div>

        <div className="flex flex-col gap-8">
          {COLUMNS.map(({ key, title }) => (
            <div key={key}>
              <h3 className="mb-4 border-b-2 border-border pb-1 font-heading text-[22px]/7">{title}</h3>
              {timeline[key].length === 0 ? (
                <SectionEmpty what={key} />
              ) : (
                <ul className="flex flex-col gap-6 border-l-4 border-border pl-4 md:pl-6">
                  {timeline[key].map((entry, i) => (
                    <li key={`${entry.title}-${entry.period}`}>
                      <TimelineCard entry={entry} current={i === 0} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
