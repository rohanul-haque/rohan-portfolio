import Link from "next/link";
import { Suspense } from "react";
import { SearchInput } from "@/components/common/search-input";
import { SortSelect } from "@/components/site/sort-select";
import { buttonVariants } from "@/components/ui/button";
import { listHref, type ListParams } from "@/lib/list-url";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };

type ListToolbarProps = {
  /** Page path, e.g. `/projects`; category links point here. */
  basePath: string;
  searchLabel: string;
  searchPlaceholder: string;
  q: string;
  /** Category tabs (first option = "All", value ""). Omit for no tabs. */
  categories?: Option[];
  category?: string;
  categoryParam?: string;
  /** Sort dropdown. Omit for none. */
  sortOptions?: Option[];
  sort?: string;
  /** Values that are the default and so are left out of URLs. */
  defaults?: ListParams;
};

/**
 * Search + category tabs + sort for the public list pages. Nothing is filtered in the browser: the search box (debounced,
 * no button), the tabs and the sort all change the URL, and the server renders the matching page of results.
 */
export function ListToolbar({ basePath, searchLabel, searchPlaceholder, q, categories, category = "", categoryParam = "category", sortOptions, sort, defaults = {} }: ListToolbarProps) {
  const hrefFor = (value: string) => listHref(basePath, { q, [categoryParam]: value, sort }, defaults);

  return (
    <div role="search" aria-label={searchLabel} className="flex flex-wrap items-center justify-between gap-4 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow">
      <Suspense fallback={<div className="h-11 min-w-55 flex-1 rounded-base border-2 border-border bg-background" />}>
        <SearchInput placeholder={searchPlaceholder} label={searchLabel} className="h-11 min-w-55 flex-1 bg-background" />
      </Suspense>

      {categories && categories.length > 0 ? (
        <nav aria-label="Filter by category" className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const active = c.value === category;
            return (
              <Link
                key={c.value || "all"}
                href={hrefFor(c.value)}
                aria-current={active ? "true" : undefined}
                className={cn(buttonVariants({ variant: active ? "default" : "neutral" }), "h-11 px-4 shadow-none", active ? "bg-main" : "bg-background")}
              >
                {c.label}
              </Link>
            );
          })}
        </nav>
      ) : null}

      {sortOptions && sortOptions.length > 0 && sort ? (
        <Suspense fallback={null}>
          <SortSelect label={`Sort ${searchLabel.toLowerCase()}`} value={sort} options={sortOptions} defaultValue={defaults.sort === undefined ? undefined : String(defaults.sort)} />
        </Suspense>
      ) : null}
    </div>
  );
}
