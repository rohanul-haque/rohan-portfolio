import {
  Folder,
  GraduationCap,
  LayoutDashboard,
  Mail,
  PlayCircle,
  Settings,
  Newspaper,
  User,
  Users,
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
  { title: "Hero & About", href: "/dashboard/hero-about", icon: User },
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
  return DASHBOARD_NAV.find((item) => isNavActive(pathname, item.href))?.title ?? "Dashboard";
}
