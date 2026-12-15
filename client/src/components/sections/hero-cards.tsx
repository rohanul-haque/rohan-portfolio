import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Hero, Settings, Timeline } from "@/types/api";
import { Briefcase, Clock } from "lucide-react";
import type { ReactNode } from "react";

type HeroCardsProps = {
  settings: Settings;
  timeline: Timeline | null;
  /** The cards edited in the dashboard; when missing (older heroes) the cards are derived from settings and the timeline. */
  cards?: Hero["floatCards"];
};

type FloatCardProps = {
  icon: ReactNode;
  children: ReactNode;
  /** Edge and height on the portrait, as classes. */
  place: string;
  /** Tilt in degrees, float length and start delay in seconds. */
  rotate: number;
  duration: number;
  delay: number;
};

/** A small one-line pill-card: icon + short text. */
function FloatCard({
  icon,
  children,
  place,
  rotate,
  duration,
  delay,
}: FloatCardProps) {
  return (
    <Card
      style={
        {
          "--float-rot": `${rotate}deg`,
          "--float-dur": `${duration}s`,
          "--float-delay": `${delay}s`,
        } as React.CSSProperties
      }
      className={cn(
        "hero-float absolute z-10 w-max flex-row items-center gap-1.5 bg-secondary-background px-2 py-1 text-[11px]/4 font-bold whitespace-nowrap shadow-[2px_2px_0_0_var(--border)] [--card-spacing:--spacing(1)] md:px-2.5 md:py-1.5 md:text-xs/4 md:shadow-[3px_3px_0_0_var(--border)]",
        place,
      )}
    >
      {icon}
      {children}
    </Card>
  );
}

/** Earliest year found in the experience periods ("Jan 2023 — Present" → 2023). No clock is read, so the page stays cacheable. */
function experienceSince(timeline: Timeline | null): number | null {
  const years = (timeline?.experience ?? []).flatMap((e) =>
    (e.period.match(/\b(?:19|20)\d{2}\b/g) ?? []).map(Number),
  );
  return years.length > 0 ? Math.min(...years) : null;
}

/** Position and motion of the three slots: top-left, middle-right, bottom-left. */
const SLOTS = [
  { place: "top-[9%] -left-6 md:-left-24", rotate: -2, duration: 6, delay: 0 },
  { place: "top-[46%] -right-2 md:-right-12", rotate: 2, duration: 7, delay: 0.25 },
  { place: "bottom-[9%] -left-6 md:-left-24", rotate: -2, duration: 6.5, delay: 0.5 },
] as const;

type CardContent = { icon: ReactNode; text: string };

/** Cards for heroes saved before the cards were editable: availability, experience since, reply time. */
function derivedCards(settings: Settings, timeline: Timeline | null): (CardContent | null)[] {
  const since = experienceSince(timeline);
  const { contact } = settings;
  return [
    settings.availableForWork && contact.availabilityLabel
      ? {
          icon: (
            <span className="relative flex size-2 shrink-0">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-main opacity-75" />
              <span className="relative inline-flex size-2 rounded-full border border-border bg-main" />
            </span>
          ),
          text: contact.availabilityLabel,
        }
      : null,
    since !== null ? { icon: <Briefcase className="size-3 shrink-0 md:size-3.5" />, text: `Experience since ${since}` } : null,
    contact.responseSla ? { icon: <Clock className="size-3 shrink-0 md:size-3.5" />, text: contact.responseSla } : null,
  ];
}

/**
 * Three small floating cards over the hero portrait. Text, emoji and visibility come from the Hero editor in the
 * dashboard; a hero saved before that existed keeps the old derived cards. A hidden card, or one without text, is left
 * out. Supplementary only, so hidden from assistive tech, and motion stops for visitors who ask for less of it.
 */
export function HeroCards({ settings, timeline, cards }: HeroCardsProps) {
  const content: (CardContent | null)[] = cards
    ? cards.map((c) =>
        c.visible && c.text.trim()
          ? { icon: c.icon.trim() ? <span className="shrink-0 text-sm/none md:text-base/none">{c.icon.trim()}</span> : null, text: c.text }
          : null,
      )
    : derivedCards(settings, timeline);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {SLOTS.map((slot, i) => {
        const card = content[i];
        return card ? (
          <FloatCard key={i} icon={card.icon} place={slot.place} rotate={slot.rotate} duration={slot.duration} delay={slot.delay}>
            {card.text}
          </FloatCard>
        ) : null;
      })}
    </div>
  );
}
