import Link from "next/link";
import { SiteShell } from "@/components/site/site-shell";
import { StatusCard } from "@/components/site/status-card";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: false } };

function NotFoundCard() {
  return (
    <StatusCard
      sticker="Page not found ✱"
      title="404"
      description="Looks like this route doesn’t exist — or it moved while I was refactoring."
      actions={
        <>
          <Button size="lg" nativeButton={false} render={<Link href="/" />} className="h-11 px-6 font-heading text-base">
            Go Home
          </Button>
          <Button size="lg" variant="neutral" nativeButton={false} render={<Link href="/blog" />} className="h-11 px-6 font-heading text-base">
            Read the Blog
          </Button>
        </>
      }
    />
  );
}

export default async function NotFound() {
  return (
    <SiteShell>
      <NotFoundCard />
    </SiteShell>
  );
}
