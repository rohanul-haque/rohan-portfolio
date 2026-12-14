import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@/components/ui/pagination";
import { buttonVariants } from "@/components/ui/button";
import { listHref, type ListParams } from "@/lib/list-url";
import { cn } from "@/lib/utils";

type LinkPaginationProps = {
  basePath: string;
  /** Current filters; `page` is added per link. */
  params: ListParams;
  defaults?: ListParams;
  page: number;
  totalPages: number;
};

/** 1 … 4 5 6 … 20 — always the first, last and a window around the current page. */
function pageList(page: number, total: number): (number | "gap-start" | "gap-end")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "gap-start" | "gap-end")[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev > 1) out.push(i === 1 ? "gap-start" : "gap-end");
    out.push(p);
  });
  return out;
}

const pillClass = "h-11 shadow-shadow";

/** Server-rendered pagination: every item is a real link (`?page=n`), with rel="prev"/"next". Renders nothing for a single page. */
export function LinkPagination({ basePath, params, defaults, page, totalPages }: LinkPaginationProps) {
  if (totalPages <= 1) return null;
  const hrefFor = (n: number) => listHref(basePath, { ...params, page: n }, { ...defaults, page: 1 });

  return (
    <Pagination aria-label="Pagination">
      <PaginationContent className="flex-wrap justify-center gap-2">
        <PaginationItem>
          {page > 1 ? (
            <Link href={hrefFor(page - 1)} rel="prev" className={cn(buttonVariants({ variant: "neutral" }), pillClass, "bg-secondary-background px-4")}>
              <ChevronLeft aria-hidden="true" className="size-4" />
              Prev
            </Link>
          ) : (
            <span aria-disabled="true" className={cn(buttonVariants({ variant: "neutral" }), pillClass, "pointer-events-none bg-secondary-background px-4 opacity-50 shadow-none")}>
              <ChevronLeft aria-hidden="true" className="size-4" />
              Prev
            </span>
          )}
        </PaginationItem>
        {pageList(page, totalPages).map((p) =>
          typeof p === "string" ? (
            <PaginationItem key={p}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={p}>
              <Link
                href={hrefFor(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={`Page ${p}`}
                className={cn(buttonVariants({ variant: p === page ? "default" : "neutral" }), pillClass, "w-11 px-0", p === page ? "bg-main" : "bg-secondary-background")}
              >
                {p}
              </Link>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          {page < totalPages ? (
            <Link href={hrefFor(page + 1)} rel="next" className={cn(buttonVariants({ variant: "neutral" }), pillClass, "bg-secondary-background px-4")}>
              Next
              <ChevronRight aria-hidden="true" className="size-4" />
            </Link>
          ) : (
            <span aria-disabled="true" className={cn(buttonVariants({ variant: "neutral" }), pillClass, "pointer-events-none bg-secondary-background px-4 opacity-50 shadow-none")}>
              Next
              <ChevronRight aria-hidden="true" className="size-4" />
            </span>
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
