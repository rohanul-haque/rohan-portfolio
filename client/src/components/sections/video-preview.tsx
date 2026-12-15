import { SectionComingSoon, SectionEmpty } from "@/components/site/section-notice";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Button } from "@/components/ui/button";
import { VideoCard } from "@/components/video/video-card";
import type { VideoCard as VideoCardData } from "@/types/api";

/** Latest four videos. `null` (switched off) renders nothing; empty shows "No videos found". */
export function VideoPreview({ videos }: { videos: VideoCardData[] | null }) {
  if (!videos) return <SectionComingSoon id="videos" title="Watch & Learn" />;

  return (
    <section id="videos" aria-labelledby="videos-title" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <StickerBadge color="green" rotate={2}>
            Videos ✱
          </StickerBadge>
          <h2 id="videos-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            Watch &amp; Learn
          </h2>
        </div>
        {videos.length === 0 ? (
          <SectionEmpty what="videos" />
        ) : (
          <>
            <ul className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {videos.slice(0, 4).map((video) => (
                <li key={video.url} className="min-w-0">
                  <VideoCard video={video} showDate={false} />
                </li>
              ))}
            </ul>
            <div className="mt-8 flex justify-center">
              <Button size="lg" variant="neutral" nativeButton={false} render={<Link href="/videos" />}>
                See all videos
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
