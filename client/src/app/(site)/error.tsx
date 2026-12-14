"use client";

import Link from "next/link";
import { useEffect } from "react";
import { StatusCard } from "@/components/site/status-card";
import { Button } from "@/components/ui/button";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusCard
      sticker="Something broke ✱"
      title="Oops"
      description="An unexpected error stopped this page from loading. Try again, or head back home."
      actions={
        <>
          <Button size="lg" className="h-11 px-6 font-heading text-base" onClick={() => reset()}>
            Try again
          </Button>
          <Button size="lg" variant="neutral" nativeButton={false} render={<Link href="/" />} className="h-11 px-6 font-heading text-base">
            Go Home
          </Button>
        </>
      }
    />
  );
}
