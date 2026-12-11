"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
import { MOBILE_LINKS, isActiveLink, SOCIAL_LABELS } from "@/lib/site-nav";
import { cn } from "@/lib/utils";
import type { Settings } from "@/types/api";

type MobileMenuProps = {
  settings: Pick<Settings, "brandLabel" | "sections" | "socials">;
};

/** Below md: hamburger → right-hand sheet with stacked links, socials and Hire Me. Focus trap and Esc come from the Sheet. */
export function MobileMenu({ settings }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);

  // Links to a section the admin switched off are left out.
  const links = MOBILE_LINKS.filter((l) => !l.section || settings.sections[l.section] !== false);
  const socials = SOCIAL_LABELS.flatMap(([key, label]) => (settings.socials[key] ? [{ label, href: settings.socials[key] }] : []));

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="default" size="icon" aria-label="Open menu" className="md:hidden" />}>
        <Menu aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" className="bg-secondary-background">
        <SheetHeader className="border-b-2 border-border pr-12">
          <SheetTitle className="text-xl">{settings.brandLabel}</SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
        </SheetHeader>

        <nav aria-label="Mobile navigation" className="flex flex-col gap-2 overflow-y-auto px-4">
          {links.map(({ href, label }) => {
            // Anchor links (`/#skills`) are never "current"; page links match like the desktop bar.
            const active = !href.includes("#") && isActiveLink(pathname, href);
            return (
              <Button
                key={label}
                variant={active ? "default" : "neutral"}
                size="lg"
                nativeButton={false}
                render={<Link href={href} onClick={close} aria-current={active ? "page" : undefined} />}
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
          {socials.length > 0 && (
            <ul aria-label="Social profiles" className="flex flex-wrap gap-2">
              {socials.map(({ label, href }) => (
                <li key={label}>
                  <Button
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<a href={href} target="_blank" rel="me noopener noreferrer" />}
                  >
                    {label}
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <Button size="lg" nativeButton={false} render={<Link href="/contact" onClick={close} />} className="h-12 text-lg font-heading">
            Hire Me
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
