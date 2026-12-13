"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useState } from "react";

export type FilterItem = { key: string; node: React.ReactNode };
export type FilterOption = { value: string; label: string };

/** Client-side category filter over cards already rendered by the server (no refetch). Shows at most `limit` cards. */
export function ProjectsFilter({
  options,
  items,
  limit,
}: {
  options: FilterOption[];
  items: FilterItem[];
  limit: number;
}) {
  const [active, setActive] = useState("all");
  const visible = items
    .filter((i) => active === "all" || i.key.split("|")[0] === active)
    .slice(0, limit);

  return (
    <>
      <div className="mb-8 flex justify-center">
        <ToggleGroup
          aria-label="Filter projects by category"
          value={[active]}
          onValueChange={(v) => setActive(v[0] ?? active)}
          spacing={1}
          className="flex-wrap justify-center rounded-base border-2 border-border bg-background p-1"
        >
          {options.map((o) => (
            <ToggleGroupItem
              key={o.value}
              value={o.value}
              className="h-11 border-transparent bg-transparent aria-pressed:border-border aria-pressed:bg-main px-2.5 text-xs font-bold md:px-4 md:text-sm"
            >
              {o.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <ul className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((i) => (
          <li key={i.key} className="min-w-0">
            {i.node}
          </li>
        ))}
      </ul>
    </>
  );
}
