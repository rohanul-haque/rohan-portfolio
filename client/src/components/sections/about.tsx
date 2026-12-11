import { ArrowRight, Download } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { initials, isBangla } from "@/lib/text";
import { cn } from "@/lib/utils";
import type { About as AboutData } from "@/types/api";

type AboutProps = {
  about: AboutData;
  /** Person's name — used in the portrait's alt text and initials fallback. */
  name: string;
  /** `home`: label + heading above the block. `page`: no label/heading (the page has its own H1) and a larger portrait. */
  variant?: "home" | "page";
};

/** About block shared by the home page and /about. Pass `null` upstream to hide the section. */
export function About({ about, name, variant = "home" }: AboutProps) {
  const page = variant === "page";
  const seeWork = about.seeWorkHref.trim();
  const external = /^https?:\/\//i.test(seeWork);

  return (
    <section id="about" aria-labelledby={page ? undefined : "about-title"} className="py-12 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4">
        {!page && (
          <div className="mb-10 flex flex-col items-center gap-3 text-center">
            <StickerBadge color="yellow" rotate={-2}>
              Who I Am
            </StickerBadge>
            <h2 id="about-title" className="font-heading text-3xl md:text-4xl">
              {about.heading}
            </h2>
          </div>
        )}

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className={cn(page ? "lg:col-span-6" : "lg:col-span-5")}>
            <Card className="gap-0 bg-secondary-background p-3 [--card-spacing:--spacing(3)]">
              <div className={cn("relative overflow-hidden rounded-base border-2 border-border bg-main", page ? "aspect-[4/3] lg:aspect-[5/4]" : "aspect-[4/3]")}>
                {about.image ? (
                  <Image
                    src={about.image.url}
                    alt={about.image.alt || `Portrait of ${name}`}
                    fill
                    sizes={page ? "(min-width: 1024px) 560px, 100vw" : "(min-width: 1024px) 460px, 100vw"}
                    className="object-cover object-[50%_26%]"
                  />
                ) : (
                  <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-heading text-7xl text-main-foreground">
                    {initials(name)}
                  </span>
                )}
              </div>
            </Card>
          </div>

          <Card className={cn("gap-6 bg-secondary-background p-6 [--card-spacing:--spacing(6)] md:p-8", page ? "lg:col-span-6" : "lg:col-span-7")}>
            <div className="flex flex-col gap-4 text-lg">
              {about.paragraphs.map((text, i) => (
                <p
                  key={i}
                  {...(isBangla(text) ? { lang: "bn" } : {})}
                  className={cn(isBangla(text) && "font-bangla", i > 0 && "text-muted-foreground")}
                >
                  {text}
                </p>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {about.cv?.url && (
                <Button
                  size="lg"
                  nativeButton={false}
                  render={<a href={about.cv.url} download target="_blank" rel="noopener noreferrer" />}
                >
                  <Download aria-hidden="true" />
                  Download CV
                </Button>
              )}
              {seeWork && (
                <Button
                  size="lg"
                  variant="neutral"
                  nativeButton={false}
                  render={external ? <a href={seeWork} target="_blank" rel="noopener noreferrer" /> : <Link href={seeWork} />}
                >
                  See Work
                  <ArrowRight aria-hidden="true" />
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
