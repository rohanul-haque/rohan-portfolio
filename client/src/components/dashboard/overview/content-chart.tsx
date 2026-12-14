"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import type { ContentMonth } from "@/components/dashboard/overview/types";
import { Card } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";

const CONFIG = {
  posts: { label: "Posts", color: "var(--main)" },
  videos: { label: "Videos", color: "var(--accent-yellow)" },
  projects: { label: "Projects", color: "var(--accent-pink)" },
} satisfies ChartConfig;

const LEGEND = [
  { key: "posts", bg: "bg-main" },
  { key: "videos", bg: "bg-accent-yellow" },
  { key: "projects", bg: "bg-accent-pink" },
] as const;

/** "2026-07" → "Jul" (UTC, so the label never shifts with the viewer's timezone). */
const monthLabel = (month: string) => new Date(`${month}-01T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });

export function ContentChart({ data }: { data: ContentMonth[] }) {
  const empty = data.every((d) => d.posts + d.videos + d.projects === 0);
  const rows = data.map((d) => ({ ...d, label: monthLabel(d.month) }));

  return (
    <Card className="gap-4 bg-secondary-background p-6 [--card-spacing:--spacing(6)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl">Content Published Per Month</h2>
          <p className="text-sm text-muted-foreground">Last {data.length} months across Blog Posts, Videos, and Projects</p>
        </div>
        <ul className="flex flex-wrap items-center gap-3 text-sm font-bold">
          {LEGEND.map(({ key, bg }) => (
            <li key={key} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`size-3 rounded-sm border-2 border-border ${bg}`} />
              {CONFIG[key].label}
            </li>
          ))}
        </ul>
      </div>
      {empty ? (
        <p className="flex h-56 items-center justify-center rounded-base border-2 border-dashed border-border text-sm text-muted-foreground">
          Nothing published in this period yet.
        </p>
      ) : (
        <ChartContainer config={CONFIG} className="h-56 w-full">
          <BarChart data={rows} barGap={4} margin={{ left: -16, right: 4, top: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="4 4" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Bar dataKey="posts" fill="var(--color-posts)" stroke="var(--border)" strokeWidth={2} radius={[2, 2, 0, 0]} />
            <Bar dataKey="videos" fill="var(--color-videos)" stroke="var(--border)" strokeWidth={2} radius={[2, 2, 0, 0]} />
            <Bar dataKey="projects" fill="var(--color-projects)" stroke="var(--border)" strokeWidth={2} radius={[2, 2, 0, 0]} />
          </BarChart>
        </ChartContainer>
      )}
    </Card>
  );
}

export function ContentChartSkeleton() {
  return (
    <Card aria-hidden="true" className="gap-4 bg-secondary-background p-6 [--card-spacing:--spacing(6)]">
      <Skeleton className="h-6 w-64" />
      <Skeleton className="h-56 w-full" />
    </Card>
  );
}
