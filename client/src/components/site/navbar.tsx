import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MobileMenu } from "@/components/site/mobile-menu";
import { NavLinks } from "@/components/site/nav-links";
import { ThemeToggle } from "@/components/site/theme-toggle";
import type { Settings } from "@/types/api";

type NavbarProps = { settings: Pick<Settings, "brandLabel" | "brandLogo" | "availableForWork" | "sections" | "socials"> };

/** Sticky 72px bar: brand, links (md+), theme toggle and Hire Me (md+). Below md the links collapse into the MobileMenu sheet. */
export function Navbar({ settings }: NavbarProps) {
  const { brandLabel, brandLogo, availableForWork } = settings;
  return (
    <header className="sticky top-0 z-50 h-[72px] border-b-2 border-border bg-secondary-background">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-3 px-4">
        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/"
            aria-label={`${brandLabel} — home`}
            className="flex items-center gap-3 rounded-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border"
          >
            <Avatar size="lg" className="rounded-base bg-main">
              {brandLogo && <AvatarImage src={brandLogo.url} alt="" className="rounded-base object-cover object-top" />}
              <AvatarFallback className="rounded-base bg-main font-heading text-main-foreground">
                {Array.from(brandLabel)[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="font-heading text-xl tracking-tight">{brandLabel}</span>
          </Link>
          {availableForWork && (
            <Badge className="hidden bg-accent-green text-main-foreground xl:inline-flex">
              <span aria-hidden="true" className="size-2 rounded-full border border-border bg-main-foreground" />
              Available
            </Badge>
          )}
        </div>

        <NavLinks className="hidden md:flex" />

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Button nativeButton={false} render={<Link href="/contact" />} className="hidden md:inline-flex">
            Hire Me
          </Button>
          <MobileMenu settings={settings} />
        </div>
      </div>
    </header>
  );
}
