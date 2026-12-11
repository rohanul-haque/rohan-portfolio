import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Counter } from "@/types/api";

const COLORS: Record<Counter["color"], string> = {
  main: "bg-main",
  yellow: "bg-accent-yellow",
  pink: "bg-accent-pink",
  green: "bg-accent-green",
};

/** Fewer cards → fewer columns, so 2–3 counters still fill the row. */
function columns(count: number) {
  if (count <= 2) return "grid-cols-2";
  if (count === 3) return "grid-cols-2 lg:grid-cols-3";
  return "grid-cols-2 lg:grid-cols-4";
}

/** Row of big-number counter cards (`null`/empty renders nothing). Values are already resolved by the API (auto-sourced ones included). */
export function Stats({ counters }: { counters: Counter[] | null }) {
  if (!counters || counters.length === 0) return null;
  return (
    <section id="stats" aria-label="Stats" className="py-8 md:py-12">
      <div className="mx-auto max-w-[1200px] px-4">
        <ul className={cn("grid items-stretch gap-4 md:gap-6", columns(counters.length))}>
          {counters.map((c) => (
            <li key={c.label} className="flex">
              <Card
                className={cn(
                  "w-full justify-between gap-2 px-5 py-5 text-main-foreground md:px-6 md:py-6",
                  COLORS[c.color],
                )}
              >
                <p className="font-heading text-4xl tabular-nums md:text-5xl">
                  {c.value.toLocaleString("en-US")}
                  {c.suffix}
                </p>
                <p className="text-sm font-bold uppercase">{c.label}</p>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
