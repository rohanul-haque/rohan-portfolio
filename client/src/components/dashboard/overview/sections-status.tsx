import Link from "next/link";
import type { SectionKey, StatsSummary } from "@/components/dashboard/overview/types";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Each public section → the label and the editor that controls it. */
const SECTIONS: { key: SectionKey | "marquee"; label: string; href: string }[] = [
  { key: "hero", label: "Hero", href: "/dashboard/hero" },
  { key: "marquee", label: "Marquee", href: "/dashboard/marquee" },
  { key: "stats", label: "Stats", href: "/dashboard/stats" },
  { key: "about", label: "About", href: "/dashboard/about" },
  { key: "skills", label: "Skills", href: "/dashboard/skills" },
  { key: "journey", label: "Experience & Education", href: "/dashboard/experience" },
  { key: "projects", label: "Projects", href: "/dashboard/projects" },
  { key: "team", label: "Core Team", href: "/dashboard/team" },
  { key: "blog", label: "Blogs", href: "/dashboard/blog" },
  { key: "videos", label: "Videos", href: "/dashboard/videos" },
  { key: "contact", label: "Contact", href: "/dashboard/messages" },
];

export function SectionsStatus({ flags }: { flags: StatsSummary["sections"]["flags"] }) {
  return (
    <Card id="sections-status" className="gap-3 bg-secondary-background p-6 [--card-spacing:--spacing(6)] lg:col-span-4">
      <h2 className="font-heading text-xl">Portfolio Sections Status</h2>
      <ul className="flex flex-col gap-2">
        {SECTIONS.map(({ key, label, href }) => {
          const live = flags[key];
          return (
            <li key={key}>
              <Link
                href={href}
                className="flex items-center justify-between gap-2 rounded-base border-2 border-border bg-background p-3 hover:bg-main/15 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span className="font-bold">{label}</span>
                <Badge className={cn("text-main-foreground", live ? "bg-accent-green" : "bg-accent-pink")}>{live ? "Live" : "Hidden"}</Badge>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function SectionsStatusSkeleton() {
  return (
    <Card aria-hidden="true" className="gap-3 bg-secondary-background p-6 lg:col-span-4">
      <Skeleton className="h-6 w-52" />
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-11 w-full" />
      ))}
    </Card>
  );
}
