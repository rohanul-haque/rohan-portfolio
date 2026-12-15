import { MarqueeEditor } from "@/components/dashboard/marquee/marquee-editor";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Marquee" };

export default function MarqueePage() {
  return <MarqueeEditor />;
}
