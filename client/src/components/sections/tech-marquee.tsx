import Marquee from "@/components/ui/marquee";

/** Scrolling strip of technologies separated by ✱. Renders nothing when the list is empty. */
export function TechMarquee({ items }: { items: string[] }) {
  const unique = [...new Set(items.map((i) => i.trim()).filter(Boolean))];
  if (unique.length === 0) return null;
  return (
    <div aria-label="Technologies" role="group" className="mt-12 font-heading uppercase">
      <Marquee items={unique.map((item) => `${item} ✱`)} />
    </div>
  );
}
