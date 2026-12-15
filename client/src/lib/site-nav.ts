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

/** Which dashboard visibility switch hides a nav link. Shared by the desktop bar, the mobile menu and the footer. */
export const LINK_SECTION: Partial<Record<string, SectionKey>> = {
  "/about": "about",
  "/projects": "projects",
  "/blog": "blog",
  "/videos": "videos",
  "/contact": "contact",
};
