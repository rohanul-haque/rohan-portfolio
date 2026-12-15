import { Suspense } from "react";
import { VideosManager } from "@/components/dashboard/videos/videos-manager";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Watch & Learn" };

export default function VideosPage() {
  return (
    <Suspense>
      <VideosManager />
    </Suspense>
  );
}
