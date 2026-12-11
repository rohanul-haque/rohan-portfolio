import { Download } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { RotatingRoles } from "@/components/sections/rotating-roles";
import { TechMarquee } from "@/components/sections/tech-marquee";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { About, Cta, Hero as HeroData } from "@/types/api";

type HeroProps = {
  hero: HeroData;
  cv: About["cv"];
  availableForWork: boolean;
  /** Small sticker texts around the portrait, built by the page from live data (e.g. "3+ Years"). */
  stickers?: { experience?: string; location?: string };
};

/** "Download CV" points at the uploaded CV when the link is empty or `#cv`; without a file the button is dropped. */
function resolveCta(cta: Cta, cv: About["cv"]): { href: string; download?: boolean } | null {
  const href = cta.href.trim();
  if (href === "" || href === "#cv") return cv?.url ? { href: cv.url, download: true } : null;
  return { href };
}

function CtaButton({ cta, cv, primary }: { cta: Cta; cv: About["cv"]; primary?: boolean }) {
  const target = resolveCta(cta, cv);
  if (!target) return null;
  const external = /^https?:\/\//i.test(target.href);
  return (
    <Button
      size="lg"
      variant={primary ? "default" : "neutral"}
      nativeButton={false}
      render={
        external ? (
          <a href={target.href} {...(target.download ? { download: "" } : {})} target="_blank" rel="noopener noreferrer" />
        ) : (
          <Link href={target.href} />
        )
      }
    >
      {primary && <Download aria-hidden="true" />}
      {cta.label}
    </Button>
  );
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0]?.toUpperCase()).join("");
}

/** Home hero: greeting, name, rotating role, intro, CTAs and a portrait card; the tech marquee runs underneath. */
export function Hero({ hero, cv, availableForWork, stickers }: HeroProps) {
  const alt = `${hero.name} — ${hero.roles[0] ?? "Portfolio"}`;
  return (
    <section id="home" aria-labelledby="hero-title" className="pt-10 pb-12 md:pt-16 md:pb-16">
      <div className="mx-auto max-w-[1200px] px-4">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col items-start gap-5 lg:col-span-7">
            <StickerBadge rotate={-2} color="yellow">
              <span aria-hidden="true">👋</span> {hero.greeting}
            </StickerBadge>

            <h1 id="hero-title" className="font-heading text-4xl text-balance sm:text-5xl lg:text-7xl">
              {hero.name}
            </h1>
            {hero.nameBn && (
              <p lang="bn" className="font-bangla text-2xl font-bold sm:text-3xl">
                {hero.nameBn}
              </p>
            )}

            <RotatingRoles roles={hero.roles} className="min-h-8 font-mono text-lg sm:text-xl" />

            <p className="max-w-prose text-lg text-pretty">{hero.intro}</p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <CtaButton cta={hero.primaryCta} cv={cv} primary />
              <CtaButton cta={hero.secondaryCta} cv={cv} />
            </div>
          </div>

          {/* Portrait first on mobile, right-hand column from lg. */}
          <div className="order-first flex justify-center lg:order-last lg:col-span-5 lg:justify-end">
            <div className="relative w-full max-w-[300px] sm:max-w-[380px]">
              <Card className="rotate-2 gap-0 bg-secondary-background p-3 [--card-spacing:--spacing(3)]">
                <div className="relative aspect-[3/4] overflow-hidden rounded-base border-2 border-border bg-main">
                  {hero.image ? (
                    <Image
                      src={hero.image.url}
                      alt={hero.image.alt || alt}
                      fill
                      priority
                      sizes="(min-width: 1024px) 380px, 300px"
                      className="object-cover object-bottom"
                    />
                  ) : (
                    <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-heading text-8xl text-main-foreground">
                      {initials(hero.name)}
                    </span>
                  )}
                </div>
              </Card>

              {stickers?.experience && (
                <StickerBadge rotate={-2} color="pink" className="absolute -top-3 -left-3 sm:-left-5">
                  {stickers.experience}
                </StickerBadge>
              )}
              {stickers?.location && (
                <StickerBadge rotate={2} color="green" className="absolute -right-2 bottom-16 sm:-right-5">
                  📍 {stickers.location}
                </StickerBadge>
              )}
              {availableForWork && (
                <StickerBadge rotate={-1} color="yellow" className="absolute -bottom-3 left-4">
                  ⭐ Open to work
                </StickerBadge>
              )}
            </div>
          </div>
        </div>
      </div>

      <TechMarquee items={hero.techMarquee} />
    </section>
  );
}
