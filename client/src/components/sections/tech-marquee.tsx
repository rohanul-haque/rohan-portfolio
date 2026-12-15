import Marquee from "@/components/ui/marquee";
import { cn } from "@/lib/utils";
import type { MarqueeData } from "@/types/api";

/** One full loop takes this many seconds at speed 1; speed 3 (the default) = 18 s, speed 10 = 5.4 s. */
const SECONDS_AT_SPEED_1 = 54;

export const marqueeDuration = (speed: number): number => Math.round((SECONDS_AT_SPEED_1 / Math.min(10, Math.max(1, speed))) * 10) / 10;

/**
 * Scrolling strip of technologies. Speed, direction, hover-pause and the separator all come from the dashboard.
 * Renders nothing when there are no items. The library Marquee has fixed sizing, so the Stitch look
 * (22px extrabold, tight padding) is applied from this wrapper.
 */
export function TechMarquee({ marquee, className }: { marquee: MarqueeData | null; className?: string }) {
  const items = marquee ? [...new Set(marquee.items.map((i) => i.trim()).filter(Boolean))] : [];
  if (!marquee || items.length === 0) return null;
  const separator = marquee.separator.trim();

  return (
    <div
      aria-label="Technologies"
      role="group"
      style={{ "--marquee-duration": `${marqueeDuration(marquee.speed)}s` } as React.CSSProperties}
      className={cn(
        "font-heading uppercase [&_.animate-marquee]:py-4 [&_.animate-marquee]:[animation-duration:var(--marquee-duration)] [&_.animate-marquee2]:[animation-duration:var(--marquee-duration)] [&_.animate-marquee2]:py-4 [&_span]:text-[22px]/7 [&_span]:font-extrabold [&_span]:tracking-wide",
        marquee.direction === "right" && "[&_.animate-marquee]:[animation-direction:reverse] [&_.animate-marquee2]:[animation-direction:reverse]",
        marquee.pauseOnHover && "[&:hover_.animate-marquee]:[animation-play-state:paused] [&:hover_.animate-marquee2]:[animation-play-state:paused]",
        className,
      )}
    >
      <Marquee items={items.map((item) => (separator ? `${item}  ${separator}` : `${item} `))} />
    </div>
  );
}
