import type { SectionKey } from "@/types/api";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/videos", label: "Videos" },
  { href: "/contact", label: "Contact" },
] as const;

/** `/` matches only itself; any other link also matches its nested routes (`/blog/x` → `/blog`). */
export function isActiveLink(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}


/** Mobile drawer links. `section` ties a link to a dashboard visibility switch. */
export const MOBILE_LINKS: ReadonlyArray<{ href: string; label: string; section?: SectionKey }> = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About", section: "about" },
  { href: "/#skills", label: "Skills", section: "skills" },
  { href: "/#journey", label: "Journey", section: "journey" },
  { href: "/projects", label: "Projects", section: "projects" },
  { href: "/#team", label: "Team", section: "team" },
  { href: "/blog", label: "Blog", section: "blog" },
  { href: "/videos", label: "Videos", section: "videos" },
];

export const SOCIAL_LABELS = [
  ["github", "GitHub"],
  ["linkedin", "LinkedIn"],
  ["facebook", "Facebook"],
  ["instagram", "Instagram"],
  ["youtube", "YouTube"],
  ["x", "X"],
] as const;
