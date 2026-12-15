"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { pageList } from "@/lib/page-list";

type Meta = { page: number; limit: number; total: number; totalPages: number };

/** Current `?page=` of a dashboard list (1 when missing or invalid). */
export function usePageParam(): number {
  const raw = Number.parseInt(useSearchParams().get("page") ?? "", 10);
  return Number.isFinite(raw) && raw >= 1 ? raw : 1;
}

/**
 * Pager under a dashboard list. The page lives in `?page=`; the list asks the server for just that page, so nothing is
 * sliced in the browser. Renders nothing when everything fits on one page.
 */
export function DashboardPagination({ meta, noun }: { meta: Meta | undefined; noun: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const go = (n: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (n <= 1) params.delete("page");
    else params.set("page", String(n));
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // After deleting the last item of the last page, or opening a stale `?page=9`, fall back to the last real page.
  const lastPage = meta ? Math.max(1, meta.totalPages) : 1;
  const stale = !!meta && meta.page > lastPage;
  useEffect(() => {
    if (stale) go(lastPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stale, lastPage]);

  if (!meta || meta.totalPages <= 1) return null;
  const from = (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        Showing {from}–{to} of {meta.total} {noun}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="neutral" size="sm" disabled={meta.page <= 1} onClick={() => go(meta.page - 1)}>
          <ChevronLeft aria-hidden="true" />
          Prev
        </Button>
        {pageList(meta.page, meta.totalPages).map((p) =>
          typeof p === "string" ? (
            <span key={p} aria-hidden="true" className="px-1 font-bold">
              …
            </span>
          ) : (
            <Button key={p} type="button" size="sm" variant={p === meta.page ? "default" : "neutral"} aria-current={p === meta.page ? "page" : undefined} onClick={() => go(p)}>
              {p}
            </Button>
          ),
        )}
        <Button type="button" variant="neutral" size="sm" disabled={meta.page >= meta.totalPages} onClick={() => go(meta.page + 1)}>
          Next
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
