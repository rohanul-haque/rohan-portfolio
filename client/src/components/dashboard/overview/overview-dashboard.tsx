"use client";

import { useQuery } from "@tanstack/react-query";
import { ContentChart, ContentChartSkeleton } from "@/components/dashboard/overview/content-chart";
import { KpiGrid, KpiGridSkeleton } from "@/components/dashboard/overview/kpi-grid";
import { RecentMessages, RecentMessagesSkeleton } from "@/components/dashboard/overview/recent-messages";
import { SectionsStatus, SectionsStatusSkeleton } from "@/components/dashboard/overview/sections-status";
import { CONTENT_PER_MONTH_KEY, STATS_SUMMARY_KEY, type ContentMonth, type StatsSummary } from "@/components/dashboard/overview/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/lib/admin-api";

const MONTHS = 6;

/** Overview body: loads the two stats endpoints and lays out KPIs, chart, recent messages and section chips. */
export function OverviewDashboard() {
  const summary = useQuery({ queryKey: STATS_SUMMARY_KEY, queryFn: () => adminApi<StatsSummary>("/stats/summary") });
  const chart = useQuery({
    queryKey: [...CONTENT_PER_MONTH_KEY, MONTHS],
    queryFn: () => adminApi<ContentMonth[]>(`/stats/content-per-month?months=${MONTHS}`),
  });

  const failed = summary.error ?? chart.error;

  return (
    <div className="flex flex-col gap-8">
      {failed ? (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>Could not load the dashboard numbers: {failed.message}</span>
            <Button
              size="sm"
              variant="neutral"
              onClick={() => {
                void summary.refetch();
                void chart.refetch();
              }}
            >
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {summary.data ? <KpiGrid summary={summary.data} /> : <KpiGridSkeleton />}
      {chart.data ? <ContentChart data={chart.data} /> : <ContentChartSkeleton />}

      <section aria-label="Recent messages and section statuses" className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {summary.data ? <RecentMessages messages={summary.data.recentMessages} /> : <RecentMessagesSkeleton />}
        {summary.data ? <SectionsStatus flags={summary.data.sections.flags} /> : <SectionsStatusSkeleton />}
      </section>
    </div>
  );
}
