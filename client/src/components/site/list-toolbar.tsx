import { Search } from "lucide-react";
import Link from "next/link";
import { SortSelect } from "@/components/site/sort-select";
import { buttonVariants } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { listHref, type ListParams } from "@/lib/list-url";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };

type ListToolbarProps = {
  /** Page path, e.g. `/projects`. The form submits back to it with GET, so everything works without JavaScript. */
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

/** Search + category tabs + sort for the public list pages (Projects now; Blog and Videos reuse it). Server-rendered; state lives in the URL. */
export function ListToolbar({ basePath, searchLabel, searchPlaceholder, q, categories, category = "", categoryParam = "category", sortOptions, sort, defaults = {} }: ListToolbarProps) {
  const hrefFor = (value: string) => listHref(basePath, { q, [categoryParam]: value, sort }, defaults);

  return (
    <form method="get" action={basePath} role="search" aria-label={searchLabel} className="flex flex-wrap items-center justify-between gap-4 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow">
      {category ? <input type="hidden" name={categoryParam} value={category} /> : null}

      <InputGroup className="h-11 min-w-55 flex-1 bg-background">
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput type="search" name="q" defaultValue={q} placeholder={searchPlaceholder} aria-label={searchLabel} maxLength={100} />
        <InputGroupAddon align="inline-end">
          <InputGroupButton type="submit" variant="default" size="sm">
            Search
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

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

      {sortOptions && sortOptions.length > 0 && sort ? <SortSelect label={`Sort ${searchLabel.toLowerCase()}`} value={sort} options={sortOptions} /> : null}
    </form>
  );
}
