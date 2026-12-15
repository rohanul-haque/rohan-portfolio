import Link from "next/link";
import { BrandLink } from "@/components/site/brand-link";
import { SocialLinks } from "@/components/site/social-links";
import { LINK_SECTION, NAV_LINKS } from "@/lib/site-nav";
import type { Settings } from "@/types/api";

/** `bg-main` footer: brand + bio, quick links, then Connect (Facebook / LinkedIn / GitHub icons only), copyright. */
export function Footer({ settings }: { settings: Settings }) {
  const links = NAV_LINKS.filter((l) => {
    const section = LINK_SECTION[l.href];
    return !section || settings.sections[section] !== false;
  });

  return (
    <footer className="border-t-2 border-border bg-main text-main-foreground">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-4 py-8 md:px-6 md:grid-cols-3">
        <div className="flex flex-col gap-2">
          <BrandLink brandLabel={settings.brandLabel} brandLogo={settings.brandLogo} />
          {settings.footer.bio && <p>{settings.footer.bio}</p>}
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-2">
          <h2 className="font-heading text-sm uppercase">Quick Links</h2>
          <ul className="grid grid-cols-2 gap-1">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="hover:underline focus-visible:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-2">
          <h2 className="font-heading text-sm uppercase">Connect</h2>
          <SocialLinks
            socials={{ facebook: settings.socials.facebook, linkedin: settings.socials.linkedin, github: settings.socials.github }}
            name={settings.siteName}
          />
        </div>
      </div>

      <div className="border-t-2 border-border">
        <div className="mx-auto flex max-w-[1200px] items-center justify-center px-4 py-4 md:px-6">
          <p className="text-center text-sm font-bold">{settings.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
