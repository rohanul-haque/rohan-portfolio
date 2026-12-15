"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SocialLinks } from "@/components/site/social-links";
import { LINK_SECTION, NAV_LINKS, isActiveLink } from "@/lib/site-nav";
import { cn } from "@/lib/utils";
import type { Settings } from "@/types/api";

type MobileMenuProps = {
  settings: Pick<Settings, "brandLabel" | "siteName" | "sections" | "socials">;
};

/** Below lg: hamburger → right-hand sheet with stacked links, socials and Hire Me. Focus trap and Esc come from the Sheet. */
export function MobileMenu({ settings }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const close = () => setOpen(false);

  // Same links as the desktop bar; a section the admin switched off is left out.
  const links = NAV_LINKS.filter((l) => {
    const section = LINK_SECTION[l.href];
    return !section || settings.sections[section] !== false;
  });

  // Close the sheet first, then navigate: the sheet's scroll lock and unmount must not swallow the click.
  const go = (e: React.MouseEvent, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    close();
    router.push(href);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="default" size="icon" aria-label="Open menu" className="lg:hidden" />}>
        <Menu aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" className="bg-secondary-background">
        <SheetHeader className="border-b-2 border-border pr-12">
          <SheetTitle className="text-xl">{settings.brandLabel}</SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
        </SheetHeader>

        <nav aria-label="Mobile navigation" className="flex flex-col gap-2 overflow-y-auto px-4">
          {links.map(({ href, label }) => {
            const active = isActiveLink(pathname, href);
            return (
              <Button
                key={label}
                variant={active ? "default" : "neutral"}
                size="lg"
                nativeButton={false}
                render={<Link href={href} onClick={(e) => go(e, href)} aria-current={active ? "page" : undefined} />}
                className={cn(
                  "h-12 justify-start px-4 font-heading text-lg",
                  !active && "border-transparent! bg-transparent! shadow-none! hover:translate-x-0! hover:translate-y-0! hover:bg-background!",
                )}
              >
                {label}
              </Button>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-4 border-t-2 border-border p-4">
          <SocialLinks socials={settings.socials} name={settings.siteName} />
          <Button size="lg" nativeButton={false} render={<Link href="/contact" onClick={(e) => go(e, "/contact")} />} className="h-12 text-lg font-heading">
            Hire Me
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
