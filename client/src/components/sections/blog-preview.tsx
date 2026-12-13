import { PostCard } from "@/components/blog/post-card";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Button } from "@/components/ui/button";
import type { PostCard as PostCardData } from "@/types/api";
import Link from "next/link";

/** Latest four posts. `null` or empty renders nothing. */
export function BlogPreview({ posts }: { posts: PostCardData[] | null }) {
  if (!posts || posts.length === 0) return null;

  return (
    <section
      id="blog"
      aria-labelledby="blog-title"
      className="border-y-2 border-border bg-secondary-background py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <StickerBadge color="pink" rotate={-2}>
            Blog ✱
          </StickerBadge>
          <h2 id="blog-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            Latest Writings
          </h2>
        </div>
        <ul className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {posts.slice(0, 4).map((post) => (
            <li key={post.slug} className="min-w-0">
              <PostCard post={post} />
            </li>
          ))}
        </ul>
        <div className="mt-8 flex justify-center">
          <Button size="lg" variant="neutral" nativeButton={false} render={<Link href="/blog" />}>
            Read all posts
          </Button>
        </div>
      </div>
    </section>
  );
}
