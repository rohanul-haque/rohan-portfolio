import {
  BarChart3,
  Folder,
  GraduationCap,
  LayoutDashboard,
  Mail,
  MoveHorizontal,
  PlayCircle,
  Settings,
  Sparkles,
  Newspaper,
  User,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type DashboardNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Show the unread-messages count next to this item. */
  unreadBadge?: boolean;
};

// Order matches the Stitch sidebar exactly.
export const DASHBOARD_NAV: DashboardNavItem[] = [
  { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { title: "Hero", href: "/dashboard/hero", icon: Sparkles },
  { title: "Marquee", href: "/dashboard/marquee", icon: MoveHorizontal },
  { title: "Stats", href: "/dashboard/stats", icon: BarChart3 },
  { title: "About", href: "/dashboard/about", icon: User },
  { title: "Skills", href: "/dashboard/skills", icon: Wrench },
  { title: "Experience & Education", href: "/dashboard/experience", icon: GraduationCap },
  { title: "Projects", href: "/dashboard/projects", icon: Folder },
  { title: "Core Team", href: "/dashboard/team", icon: Users },
  { title: "Blog Posts", href: "/dashboard/blog", icon: Newspaper },
  { title: "Watch & Learn", href: "/dashboard/videos", icon: PlayCircle },
  { title: "Contact & Messages", href: "/dashboard/messages", icon: Mail, unreadBadge: true },
  { title: "Site Settings & Footer", href: "/dashboard/settings", icon: Settings },
];

export function isNavActive(pathname: string, href: string): boolean {
  return href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard/profile") return "Profile";
  return DASHBOARD_NAV.find((item) => isNavActive(pathname, item.href))?.title ?? "Dashboard";
}
