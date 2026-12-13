import Marquee from "@/components/ui/marquee";

/**
 * Scrolling strip of technologies separated by ✱. Renders nothing when the list is empty.
 * The library Marquee has fixed sizing, so the Stitch look (22px extrabold, tight padding) is applied from this wrapper.
 */
export function TechMarquee({ items }: { items: string[] }) {
  const unique = [...new Set(items.map((i) => i.trim()).filter(Boolean))];
  if (unique.length === 0) return null;
  return (
    <div
      aria-label="Technologies"
      role="group"
      className="mt-8 font-heading uppercase [&_.animate-marquee]:py-4 [&_.animate-marquee]:[animation-duration:18s] [&_.animate-marquee2]:[animation-duration:18s] [&_.animate-marquee2]:py-4 [&_span]:text-[22px]/7 [&_span]:font-extrabold [&_span]:tracking-wide"
    >
      <Marquee items={unique.map((item) => `${item}\u2003\u2002✱`)} />
    </div>
  );
}
