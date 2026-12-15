import { Folder, GraduationCap, Globe, Mail, Newspaper, PlayCircle, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { StatsSummary } from "@/components/dashboard/overview/types";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatCompact } from "@/lib/utils";

type Kpi = { label: string; value: string; note: string; href: string; icon: LucideIcon; tint: string };

function buildKpis(s: StatsSummary): Kpi[] {
  const { projects, posts, videos, team, messages, timeline, sections } = s;
  const percent = sections.total > 0 ? Math.round((sections.visible / sections.total) * 100) : 0;
  return [
    { label: "Total Projects", value: String(projects.total), note: `+${projects.newThisMonth} this mo`, href: "/dashboard/projects", icon: Folder, tint: "bg-main" },
    { label: "Blog Posts", value: String(posts.total), note: `${posts.published} published`, href: "/dashboard/blog", icon: Newspaper, tint: "bg-accent-yellow" },
    { label: "Watch & Learn", value: String(videos.total), note: `${formatCompact(videos.totalViews)} views`, href: "/dashboard/videos", icon: PlayCircle, tint: "bg-accent-pink" },
    { label: "Core Team", value: String(team.total), note: team.active === team.total ? "All Active" : `${team.active} active`, href: "/dashboard/team", icon: Users, tint: "bg-accent-green" },
    { label: "Unread Messages", value: String(messages.unread), note: "Reply < 24h", href: "/dashboard/messages?status=unread", icon: Mail, tint: "bg-accent-pink" },
    {
      label: "Experience & Edu",
      value: String(timeline.experience + timeline.education),
      note: `${timeline.experience} Work • ${timeline.education} Edu`,
      href: "/dashboard/experience",
      icon: GraduationCap,
      tint: "bg-main",
    },
    // "Monthly Views" arrives with the phase-2 analytics (BE-21); hidden until then.
    { label: "Live Sections", value: `${sections.visible}/${sections.total}`, note: `${percent}% Online`, href: "#sections-status", icon: Globe, tint: "bg-accent-green" },
  ];
}

const GRID = "grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4";

export function KpiGrid({ summary }: { summary: StatsSummary }) {
  return (
    <section aria-label="Portfolio summary metrics" className={GRID}>
      {buildKpis(summary).map(({ label, value, note, href, icon: Icon, tint }) => (
        <Link key={label} href={href} className="group/kpi block rounded-base focus-visible:outline-2 focus-visible:outline-offset-2">
          <Card className="h-full gap-3 bg-secondary-background p-5 [--card-spacing:--spacing(5)] transition-all group-hover/kpi:translate-x-boxShadowX group-hover/kpi:translate-y-boxShadowY group-hover/kpi:shadow-none">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold uppercase text-muted-foreground">{label}</span>
              <span className={cn("flex size-9 items-center justify-center rounded-base border-2 border-border text-main-foreground", tint)}>
                <Icon aria-hidden="true" className="size-5" />
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-heading text-4xl tabular-nums">{value}</span>
              <span className="font-mono text-sm text-muted-foreground">{note}</span>
            </div>
          </Card>
        </Link>
      ))}
    </section>
  );
}

export function KpiGridSkeleton() {
  return (
    <section aria-label="Loading summary metrics" aria-busy="true" className={GRID}>
      {Array.from({ length: 7 }, (_, i) => (
        <Card key={i} className="gap-3 bg-secondary-background p-5 [--card-spacing:--spacing(5)]">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="size-9" />
          </div>
          <Skeleton className="h-10 w-24" />
        </Card>
      ))}
    </section>
  );
}
