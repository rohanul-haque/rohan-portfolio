import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BrandLink } from "@/components/site/brand-link";
import { MobileMenu } from "@/components/site/mobile-menu";
import { NavLinks } from "@/components/site/nav-links";
import { ThemeToggle } from "@/components/site/theme-toggle";
import type { Settings } from "@/types/api";

type NavbarProps = { settings: Pick<Settings, "brandLabel" | "brandLogo" | "siteName" | "availableForWork" | "sections" | "socials"> };

/** Sticky 72px bar: brand, links (md+), theme toggle and Hire Me (md+). Below md the links collapse into the MobileMenu sheet. */
export function Navbar({ settings }: NavbarProps) {
  const { brandLabel, brandLogo, availableForWork } = settings;
  return (
    <header className="sticky top-0 z-50 h-[72px] border-b-2 border-border bg-secondary-background">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-3 px-4">
        <div className="flex shrink-0 items-center gap-3">
          <BrandLink brandLabel={brandLabel} brandLogo={brandLogo} tone="main" />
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
