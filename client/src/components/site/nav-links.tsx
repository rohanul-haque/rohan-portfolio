"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { NAV_LINKS, isActiveLink } from "@/lib/site-nav";
import { cn } from "@/lib/utils";

/** Desktop links. The active one (also on nested routes: `/blog/x` → Blog) gets the main colour, border and shadow. */
export function NavLinks({ className }: { className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className={cn("items-center gap-0.5 lg:gap-1", className)}>
      {NAV_LINKS.map(({ href, label }) => {
        const active = isActiveLink(pathname, href);
        return (
          <Button
            key={href}
            variant={active ? "default" : "neutral"}
            size="lg"
            nativeButton={false}
            render={<Link href={href} aria-current={active ? "page" : undefined} />}
            className={cn(
              "px-2.5 font-heading text-sm lg:px-4 lg:text-base",
              !active && "border-transparent! bg-transparent! shadow-none! hover:translate-x-0! hover:translate-y-0! hover:bg-background!",
            )}
          >
            {label}
          </Button>
        );
      })}
    </nav>
  );
}
