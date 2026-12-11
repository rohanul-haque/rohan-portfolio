import { TimelineCard } from "@/components/sections/timeline-card";
import { StickerBadge } from "@/components/site/sticker-badge";
import type { Timeline } from "@/types/api";

const COLUMNS = [
  { key: "experience", title: "Experience" },
  { key: "education", title: "Education" },
] as const;

/** Experience | Education columns (stacked on mobile, Experience first). `null` or no entries renders nothing. */
export function Journey({ timeline }: { timeline: Timeline | null }) {
  const columns = timeline ? COLUMNS.filter((c) => timeline[c.key].length > 0) : [];
  if (!timeline || columns.length === 0) return null;

  return (
    <section id="journey" aria-labelledby="journey-title" className="py-12 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4">
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          <StickerBadge color="pink" rotate={-1}>
            Journey ✱
          </StickerBadge>
          <h2 id="journey-title" className="font-heading text-3xl md:text-4xl">
            Experience &amp; Education
          </h2>
        </div>

        <div className={columns.length > 1 ? "grid grid-cols-1 items-start gap-10 md:grid-cols-2" : "mx-auto max-w-2xl"}>
          {columns.map(({ key, title }) => (
            <div key={key}>
              <h3 className="mb-5 border-b-2 border-border pb-2 font-heading text-2xl">{title}</h3>
              <ul className="flex flex-col gap-6">
                {timeline[key].map((entry, i) => (
                  <li key={`${entry.title}-${entry.period}`}>
                    <TimelineCard entry={entry} current={i === 0} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
