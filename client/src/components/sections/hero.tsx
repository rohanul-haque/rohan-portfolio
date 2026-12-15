import { TechMarquee } from "@/components/sections/tech-marquee";
import { HeroCards } from "@/components/sections/hero-cards";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { About, Cta, Hero as HeroData, MarqueeData, Settings, Timeline } from "@/types/api";
import { Download, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import heroFallback from "../../../public/hero.png";

type HeroProps = {
  hero: HeroData;
  settings: Settings;
  /** Source of the "Experience" card. */
  timeline: Timeline | null;
  cv: About["cv"];
  /** Technology strip shown under the hero content. */
  marquee: MarqueeData | null;
};

/** "Download CV" opens the uploaded CV (in the browser's viewer, in a new tab) when the link is empty or `#cv`; without a file the button is dropped. */
function resolveCta(
  cta: Cta,
  cv: About["cv"],
): { href: string } | null {
  const href = cta.href.trim();
  if (href === "" || href === "#cv")
    return cv?.url ? { href: cv.url } : null;
  return { href };
}

function CtaButton({
  cta,
  cv,
  primary,
}: {
  cta: Cta;
  cv: About["cv"];
  primary?: boolean;
}) {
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
          <a
            href={target.href}
            target="_blank"
            rel="noopener noreferrer"
          />
        ) : (
          <Link href={target.href} />
        )
      }
    >
      {primary ? <Download aria-hidden="true" /> : <Mail aria-hidden="true" />}
      {cta.label}
    </Button>
  );
}

/** Home hero: greeting sticker, name, intro, CTAs and a tilted portrait card; the tech marquee runs underneath. */
export function Hero({ hero, settings, timeline, cv, marquee }: HeroProps) {
  const alt = `Portrait of ${hero.name}`;
  return (
    <section id="home" aria-labelledby="hero-title" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-6 lg:col-span-7">
            <StickerBadge
              rotate={-2}
              color="yellow"
              className="gap-2 px-4 py-2 shadow-[2px_2px_0_0_var(--border)] [&>svg]:size-4!"
            >
              <span aria-hidden="true" className="hero-wave text-base leading-none text-transparent [text-shadow:0_0_0_var(--main-foreground)]">👋</span>
              {hero.greeting}
            </StickerBadge>

            <h1
              id="hero-title"
              className="font-heading text-[32px]/9 font-black tracking-[-1px] text-balance md:text-[72px]/[76px] md:tracking-[-2px]"
            >
              {hero.name}
            </h1>

            <p className="max-w-prose text-lg/7 text-pretty text-muted-foreground">
              {hero.intro}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <CtaButton cta={hero.primaryCta} cv={cv} primary />
              <CtaButton cta={hero.secondaryCta} cv={cv} />
            </div>
          </div>

          {/* Portrait first on mobile, right-hand column from lg. */}
          <div className="order-first flex justify-center lg:order-last lg:col-span-5 lg:justify-end">
            <div className="relative w-full max-w-[380px]">
              <Card className="rotate-2 gap-0 bg-secondary-background p-2 shadow-[6px_6px_0_0_var(--border)] [--card-spacing:--spacing(2)]">
                <div className="relative aspect-[3/4] overflow-hidden rounded-base border-2 border-border bg-main">
                  <Image
                    src={hero.image?.url ?? heroFallback}
                    alt={hero.image?.alt || alt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 380px, 300px"
                    className="object-cover object-bottom"
                  />
                </div>
              </Card>
              <HeroCards settings={settings} timeline={timeline} cards={hero.floatCards} />
            </div>
          </div>
        </div>
      </div>

      <TechMarquee marquee={marquee} className="mt-8" />
    </section>
  );
}
