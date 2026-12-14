import { SiteShell } from "@/components/site/site-shell";

/** Public pages: skip link, Navbar, content, Footer. Navbar is FS-03; Footer is FS-05. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
