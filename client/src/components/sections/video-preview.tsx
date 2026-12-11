import { StickerBadge } from "@/components/site/sticker-badge";
import { VideoCard } from "@/components/video/video-card";
import type { VideoCard as VideoCardData } from "@/types/api";

/** Latest four videos. `null` or empty renders nothing. */
export function VideoPreview({ videos }: { videos: VideoCardData[] | null }) {
  if (!videos || videos.length === 0) return null;

  return (
    <section id="videos" aria-labelledby="videos-title" className="py-12 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4">
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          <StickerBadge color="green" rotate={2}>
            Videos ✱
          </StickerBadge>
          <h2 id="videos-title" className="font-heading text-3xl md:text-4xl">
            Watch &amp; Learn
          </h2>
        </div>
        <ul className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {videos.slice(0, 4).map((video) => (
            <li key={video.url} className="min-w-0">
              <VideoCard video={video} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
