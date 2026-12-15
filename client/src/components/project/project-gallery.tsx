"use client";

import Image from "next/image";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import type { MediaRef } from "@/types/api";

/** Screenshot carousel of bordered images. Renders nothing for an empty gallery. */
export function ProjectGallery({ images, title }: { images: MediaRef[]; title: string }) {
  if (images.length === 0) return null;

  return (
    <section aria-label={`${title} screenshots`} className="flex flex-col gap-4">
      <h2 className="font-heading text-[22px]/7 md:text-[28px]/9">Screenshots</h2>
      <Carousel opts={{ loop: images.length > 1 }} className="mx-12 sm:mx-14" aria-roledescription="carousel">
        <CarouselContent>
          {images.map((img, i) => (
            <CarouselItem key={img.publicId} aria-label={`Screenshot ${i + 1} of ${images.length}`}>
              <div className="relative aspect-video overflow-hidden rounded-base border-2 border-border bg-secondary-background">
                <Image
                  src={img.url}
                  alt={img.alt || `${title} screenshot ${i + 1}`}
                  fill
                  sizes="(min-width: 1024px) 760px, 100vw"
                  className="object-cover"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        {images.length > 1 ? (
          <>
            <CarouselPrevious />
            <CarouselNext />
          </>
        ) : null}
      </Carousel>
    </section>
  );
}
