"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type StatusTabItem = { value: string; label: string };

type StatusTabsProps = {
  items: StatusTabItem[];
  counts?: Record<string, number>;
  /** Query-string key, `status` by default. */
  param?: string;
  /** Separate bordered buttons (Stitch filter bar) instead of one joined tab strip. */
  pills?: boolean;
};

/** "All (12) · Published (10) · Draft (2)" — the active tab lives in `?status=` (first item = no param). */
export function StatusTabs({ items, counts, param = "status", pills }: StatusTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const first = items[0]?.value ?? "";
  const current = searchParams.get(param) ?? first;

  const onChange = (value: unknown) => {
    const next = new URLSearchParams(searchParams.toString());
    if (value === first) next.delete(param);
    else next.set(param, String(value));
    next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <Tabs value={items.some((i) => i.value === current) ? current : first} onValueChange={onChange} className={pills ? "w-auto" : undefined}>
      <TabsList className={cn(pills && "h-auto flex-wrap justify-start gap-1 border-0 bg-transparent p-0 shadow-none")}>
        {items.map((item) => (
          <TabsTrigger key={item.value} value={item.value} className={cn(pills && "h-11 border-border bg-secondary-background px-4 text-xs font-bold data-active:bg-main data-active:shadow-shadow")}>
            {item.label}
            {counts?.[item.value] !== undefined ? ` (${counts[item.value]})` : ""}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
